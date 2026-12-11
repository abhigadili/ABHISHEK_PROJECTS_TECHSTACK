using System.Collections.Concurrent;
using System.Reflection;
using System.Text.Json;
using ECom.Common.Web;
using ECom.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using ECom.Common.Logging;

namespace ECom.Messaging;

/// <summary>Handle one message type. Handlers must NOT call SaveChanges: the router saves once (handler changes + outbox + inbox row = one DB transaction).</summary>
public interface IMessageHandler<in TMessage> where TMessage : IntegrationMessage
{
    Task HandleAsync(TMessage message, CancellationToken ct);
}

/// <summary>Deserializes envelopes, applies inbox idempotency, invokes handlers inside a scope, then commits once.</summary>
public class MessageRouter(IServiceScopeFactory scopes, MessageTypeRegistry registry, ILogger<MessageRouter> log)
{
    private static readonly ConcurrentDictionary<Type, Func<object, IntegrationMessage, CancellationToken, Task>> Invokers = new();

    public async Task DispatchAsync(MessageEnvelope env, string consumer, CancellationToken ct)
    {
        if (!registry.TryGet(env.Type, out var type)) { log.LogDebug("Unknown message type {MessageType}; skipped", env.Type); return; }
        using var scope = scopes.CreateScope();
        var handlerType = typeof(IMessageHandler<>).MakeGenericType(type);
        var handlers = scope.ServiceProvider.GetServices(handlerType).Where(h => h is not null).ToList();
        if (handlers.Count == 0) return;                                   // this service does not care about this message

        var msg = (IntegrationMessage)JsonSerializer.Deserialize(env.Payload, type)!;
        msg.CorrelationId = env.CorrelationId;
        CorrelationContext.Current = env.CorrelationId;

        var db = scope.ServiceProvider.GetRequiredService<IOutboxDbContext>();
        if (await db.InboxMessages.AnyAsync(i => i.MessageId == env.Id && i.Consumer == consumer, ct))
        { log.EventOk("inbox", "duplicate", "Duplicate {MessageType} {MessageId} ignored by inbox ({Consumer})", env.Type, env.Id, consumer); return; }

        db.InboxMessages.Add(new InboxMessage { MessageId = env.Id, Consumer = consumer, Type = env.Type, ProcessedAt = DateTime.UtcNow });
        var invoke = Invokers.GetOrAdd(type, t =>
        {
            var m = typeof(MessageRouter).GetMethod(nameof(Call), BindingFlags.NonPublic | BindingFlags.Static)!.MakeGenericMethod(t);
            return (Func<object, IntegrationMessage, CancellationToken, Task>)Delegate.CreateDelegate(typeof(Func<object, IntegrationMessage, CancellationToken, Task>), m);
        });
        foreach (var h in handlers) await invoke(h!, msg, ct);
        await db.SaveChangesAsync(ct);
        log.EventOk("inbox", "handled", "Handled {MessageType} {MessageId} ({Consumer}), inbox row stored", env.Type, env.Id, consumer);
    }

    private static Task Call<T>(object handler, IntegrationMessage msg, CancellationToken ct) where T : IntegrationMessage
        => ((IMessageHandler<T>)handler).HandleAsync((T)msg, ct);
}
