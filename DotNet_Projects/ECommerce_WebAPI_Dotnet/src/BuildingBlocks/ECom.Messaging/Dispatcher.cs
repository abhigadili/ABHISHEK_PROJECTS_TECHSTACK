using System.Text.Json;
using ECom.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ECom.Common.Logging;

namespace ECom.Messaging;

/// <summary>Outbox dispatcher: polls unprocessed rows (ordered), publishes to Kafka/RabbitMQ, marks processed. Failures back off exponentially.</summary>
public class OutboxDispatcher<TContext>(IServiceScopeFactory scopes, KafkaProducer kafka, RabbitConnection rabbit, ILogger<OutboxDispatcher<TContext>> log) : BackgroundService
    where TContext : DbContext, IOutboxDbContext
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        await Task.Delay(2000, stop).ContinueWith(_ => { });
        while (!stop.IsCancellationRequested)
        {
            try { if (await DispatchBatchAsync(stop) == 0) await Task.Delay(500, stop); }
            catch (OperationCanceledException) { }
            catch (Exception ex) { log.EventFail("outbox", "dispatch-loop", "Dispatch loop error: {Reason}", null, LogLevel.Warning, ex.Message); await Task.Delay(3000, stop).ContinueWith(_ => { }); }
        }
    }

    public async Task<int> DispatchBatchAsync(CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TContext>();
        var now = DateTime.UtcNow;
        var batch = await db.OutboxMessages.Where(m => m.ProcessedAt == null && m.NextAttemptAt <= now && m.Attempts < 12).OrderBy(m => m.CreatedAt).Take(50).ToListAsync(ct);
        foreach (var m in batch)
        {
            try
            {
                var env = new MessageEnvelope(m.Id, m.Type, m.Payload, m.CorrelationId, m.CreatedAt);
                if (m.Transport == "kafka") await kafka.PublishAsync(m.Destination, m.RoutingKey, env, ct);
                else await rabbit.PublishAsync(m.Destination, m.RoutingKey, env, ct);
                m.ProcessedAt = DateTime.UtcNow; m.Error = null;
                log.EventOk("outbox", "publish", "Outbox published {MessageType} {MessageId} -> {Transport}:{Destination}/{RoutingKey} after {Attempts} failed attempt(s)", m.Type, m.Id, m.Transport, m.Destination, m.RoutingKey, m.Attempts);
            }
            catch (Exception ex)
            {
                m.Attempts++; m.Error = ex.Message.Length > 900 ? ex.Message[..900] : ex.Message;
                m.NextAttemptAt = DateTime.UtcNow.AddSeconds(Math.Min(60, Math.Pow(2, m.Attempts)));
                log.EventFail("outbox", "publish", "Outbox publish failed for {MessageType} {MessageId} (attempt {Attempt}, next try {NextAttempt:o}): {Reason}", null, m.Attempts >= 6 ? LogLevel.Error : LogLevel.Warning, m.Type, m.Id, m.Attempts, m.NextAttemptAt, ex.Message);
            }
            await db.SaveChangesAsync(ct);
        }
        return batch.Count;
    }
}
