using ECom.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace ECom.Messaging;

public class MessagingBuilder
{
    internal List<string> RabbitQueues { get; } = new();
    internal List<(string Group, string[] Topics)> KafkaGroups { get; } = new();
    public MessagingBuilder ConsumeRabbit(string queue) { RabbitQueues.Add(queue); return this; }
    public MessagingBuilder ConsumeKafka(string group, params string[] topics) { KafkaGroups.Add((group, topics)); return this; }
}

public static class MessagingRegistration
{
    /// <summary>Registers outbox dispatcher, consumers and every IMessageHandler&lt;&gt; found in the given assembly. Messaging:Enabled=false turns brokers off (tests).</summary>
    public static IServiceCollection AddEComMessaging<TContext>(this IServiceCollection s, IConfiguration cfg, System.Reflection.Assembly handlers, Action<MessagingBuilder>? configure = null)
        where TContext : DbContext, IOutboxDbContext
    {
        s.AddScoped<IOutboxDbContext>(sp => sp.GetRequiredService<TContext>());
        s.AddSingleton<MessageTypeRegistry>();
        s.AddSingleton<MessageRouter>();
        s.AddSingleton<KafkaProducer>();
        s.AddSingleton<RabbitConnection>();

        foreach (var t in handlers.GetTypes().Where(t => t is { IsClass: true, IsAbstract: false }))
            foreach (var i in t.GetInterfaces().Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IMessageHandler<>)))
                s.AddScoped(i, t);

        if (!cfg.GetValue("Messaging:Enabled", true)) return s;

        s.AddHostedService<OutboxDispatcher<TContext>>();
        var b = new MessagingBuilder(); configure?.Invoke(b);
        foreach (var q in b.RabbitQueues)
            s.AddSingleton<IHostedService>(sp => new RabbitConsumerHost(new RabbitConsumerSpec(q), sp.GetRequiredService<RabbitConnection>(), sp.GetRequiredService<MessageRouter>(), sp.GetRequiredService<Microsoft.Extensions.Logging.ILogger<RabbitConsumerHost>>()));
        foreach (var (g, topics) in b.KafkaGroups)
            s.AddSingleton<IHostedService>(sp => new KafkaConsumerHost(new KafkaConsumerSpec(g, topics), sp.GetRequiredService<KafkaProducer>(), sp.GetRequiredService<MessageRouter>(), sp.GetRequiredService<Microsoft.Extensions.Logging.ILogger<KafkaConsumerHost>>()));
        return s;
    }
}
