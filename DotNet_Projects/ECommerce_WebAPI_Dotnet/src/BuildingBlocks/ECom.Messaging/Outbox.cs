using System.Text.Json;
using ECom.Common.Web;
using ECom.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;

namespace ECom.Messaging;

/// <summary>Transactional outbox row: written in the SAME transaction as the business change, published later by the dispatcher.</summary>
public class OutboxMessage
{
    public Guid Id { get; set; }
    public string Transport { get; set; } = "";      // kafka | rabbit
    public string Destination { get; set; } = "";    // topic | exchange
    public string RoutingKey { get; set; } = "";     // kafka key | rabbit routing key
    public string Type { get; set; } = "";
    public string Payload { get; set; } = "";
    public string? CorrelationId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ProcessedAt { get; set; }
    public int Attempts { get; set; }
    public DateTime NextAttemptAt { get; set; }
    public string? Error { get; set; }
}

/// <summary>Inbox row: consumer-side idempotency (message id + consumer name is unique).</summary>
public class InboxMessage
{
    public long Id { get; set; }
    public Guid MessageId { get; set; }
    public string Consumer { get; set; } = "";
    public string Type { get; set; } = "";
    public DateTime ProcessedAt { get; set; }
}

public interface IOutboxDbContext
{
    DbSet<OutboxMessage> OutboxMessages { get; }
    DbSet<InboxMessage> InboxMessages { get; }
    DatabaseFacade Database { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

public record MessageRoute(string Transport, string Destination, string Key)
{
    public static MessageRoute Kafka(string topic, string key) => new("kafka", topic, key);
    public static MessageRoute Rabbit(string exchange, string routingKey) => new("rabbit", exchange, routingKey);
}

public static class OutboxExtensions
{
    public static void ConfigureMessaging(this ModelBuilder mb)
    {
        mb.Entity<OutboxMessage>(e =>
        {
            e.ToTable("outbox_messages"); e.HasKey(x => x.Id);
            e.Property(x => x.Transport).HasMaxLength(16); e.Property(x => x.Destination).HasMaxLength(128);
            e.Property(x => x.RoutingKey).HasMaxLength(128); e.Property(x => x.Type).HasMaxLength(128);
            e.Property(x => x.Payload).HasColumnType("longtext"); e.Property(x => x.CorrelationId).HasMaxLength(64);
            e.Property(x => x.Error).HasMaxLength(1000);
            e.HasIndex(x => new { x.ProcessedAt, x.NextAttemptAt });
        });
        mb.Entity<InboxMessage>(e =>
        {
            e.ToTable("inbox_messages"); e.HasKey(x => x.Id);
            e.Property(x => x.Consumer).HasMaxLength(128); e.Property(x => x.Type).HasMaxLength(128);
            e.HasIndex(x => new { x.MessageId, x.Consumer }).IsUnique();
        });
    }

    /// <summary>Adds a message to the outbox. It is persisted by the caller's next SaveChanges (atomic with business data).</summary>
    public static void Enqueue(this IOutboxDbContext db, IntegrationMessage message, MessageRoute route)
    {
        message.CorrelationId ??= CorrelationContext.Current;
        db.OutboxMessages.Add(new OutboxMessage
        {
            Id = message.MessageId, Transport = route.Transport, Destination = route.Destination, RoutingKey = route.Key,
            Type = message.GetType().Name, Payload = JsonSerializer.Serialize(message, message.GetType()),
            CorrelationId = message.CorrelationId, CreatedAt = DateTime.UtcNow, NextAttemptAt = DateTime.UtcNow
        });
    }
}

/// <summary>Wire format of every broker message.</summary>
public record MessageEnvelope(Guid Id, string Type, string Payload, string? CorrelationId, DateTime OccurredOn);

/// <summary>Maps a message type name (envelope.Type) to its CLR type, by scanning ECom.Contracts.</summary>
public class MessageTypeRegistry
{
    private readonly Dictionary<string, Type> _types = typeof(IntegrationMessage).Assembly.GetTypes()
        .Where(t => !t.IsAbstract && typeof(IntegrationMessage).IsAssignableFrom(t)).ToDictionary(t => t.Name);
    public bool TryGet(string name, out Type type) => _types.TryGetValue(name, out type!);
}
