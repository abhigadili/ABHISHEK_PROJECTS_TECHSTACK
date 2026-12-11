using System.Text.Json;
using Confluent.Kafka;
using Confluent.Kafka.Admin;
using ECom.Contracts;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ECom.Common.Logging;

namespace ECom.Messaging;

public record KafkaConsumerSpec(string GroupId, string[] Topics);

/// <summary>Singleton idempotent producer (acks=all) + topic bootstrap through the Admin client.</summary>
public class KafkaProducer(IConfiguration cfg, ILogger<KafkaProducer> log) : IDisposable
{
    private IProducer<string, string>? _producer; private readonly object _lock = new(); private static bool _topicsEnsured;
    public string Bootstrap => cfg["Kafka:BootstrapServers"] ?? "localhost:26092";

    private IProducer<string, string> Producer()
    {
        lock (_lock)
            return _producer ??= new ProducerBuilder<string, string>(new ProducerConfig
            { BootstrapServers = Bootstrap, Acks = Acks.All, EnableIdempotence = true, MessageTimeoutMs = 10000, ClientId = cfg["Service:Name"] ?? "ecom" }).Build();
    }

    public async Task PublishAsync(string topic, string key, MessageEnvelope env, CancellationToken ct)
    {
        await EnsureTopicsAsync(Bootstrap, log);
        try
        {
            var r = await Producer().ProduceAsync(topic, new Message<string, string> { Key = key, Value = JsonSerializer.Serialize(env) }, ct);
            log.EventOk("kafka", "publish", "Published {MessageType} {MessageId} to {Topic}[{Partition}]@{Offset}", env.Type, env.Id, topic, r.Partition.Value, r.Offset.Value);
        }
        catch (Exception ex) { log.EventFail("kafka", "publish", "Publish of {MessageType} {MessageId} to {Topic} failed: {Reason}", ex, LogLevel.Warning, env.Type, env.Id, topic, ex.Message); throw; }
    }

    public static async Task EnsureTopicsAsync(string bootstrap, ILogger log)
    {
        if (_topicsEnsured) return;
        using var admin = new AdminClientBuilder(new AdminClientConfig { BootstrapServers = bootstrap }).Build();
        try
        {
            await admin.CreateTopicsAsync(Topics.All.Select(t => new TopicSpecification { Name = t, NumPartitions = 3, ReplicationFactor = 1 }));
        }
        catch (CreateTopicsException ex) when (ex.Results.All(r => r.Error.Code is ErrorCode.TopicAlreadyExists or ErrorCode.NoError)) { }
        _topicsEnsured = true;
        log.EventOk("kafka", "topics-ensured", "Kafka topics ensured on {Bootstrap}", bootstrap);
    }

    public void Dispose() => _producer?.Dispose();
}

/// <summary>Kafka consumer group member: manual offset commit AFTER processing (at-least-once) + inbox idempotency. Poison messages -> dead-letter topic.</summary>
public class KafkaConsumerHost(KafkaConsumerSpec spec, KafkaProducer producer, MessageRouter router, ILogger<KafkaConsumerHost> log) : BackgroundService
{
    protected override Task ExecuteAsync(CancellationToken stop) => Task.Run(() => Loop(stop), stop);

    private async Task Loop(CancellationToken stop)
    {
        while (!stop.IsCancellationRequested)
        {
            try
            {
                await KafkaProducer.EnsureTopicsAsync(producer.Bootstrap, log);
                using var c = new ConsumerBuilder<string, string>(new ConsumerConfig
                {
                    BootstrapServers = producer.Bootstrap, GroupId = spec.GroupId, EnableAutoCommit = false,
                    AutoOffsetReset = AutoOffsetReset.Earliest, AllowAutoCreateTopics = true, SessionTimeoutMs = 15000
                }).Build();
                c.Subscribe(spec.Topics);
                log.EventOk("kafka", "subscribe", "Consumer {Group} subscribed to {Topics}", spec.GroupId, string.Join(",", spec.Topics));
                while (!stop.IsCancellationRequested)
                {
                    var cr = c.Consume(TimeSpan.FromSeconds(1));
                    if (cr is null || cr.IsPartitionEOF) continue;
                    await ProcessAsync(cr, stop);
                    c.Commit(cr);
                }
            }
            catch (OperationCanceledException) { }
            catch (Exception ex) { log.EventFail("kafka", "consume-loop", "Consumer {Group} error: {Reason}. Retrying in 5s", null, LogLevel.Warning, spec.GroupId, ex.Message); try { await Task.Delay(5000, stop); } catch { } }
        }
    }

    private async Task ProcessAsync(ConsumeResult<string, string> cr, CancellationToken stop)
    {
        for (var attempt = 1; attempt <= 3; attempt++)
        {
            try
            {
                var env = JsonSerializer.Deserialize<MessageEnvelope>(cr.Message.Value)!;
                await router.DispatchAsync(env, spec.GroupId, stop);
                log.EventOk("kafka", "consume", "Consumed {MessageType} {MessageId} from {Topic}[{Partition}]@{Offset} by {Group}", env.Type, env.Id, cr.Topic, cr.Partition.Value, cr.Offset.Value, spec.GroupId);
                return;
            }
            catch (Exception ex) when (attempt < 3) { log.EventFail("kafka", "handler-retry", "Handler failed ({Attempt}/3) for {Topic}@{Offset}: {Reason}", null, LogLevel.Warning, attempt, cr.Topic, cr.Offset.Value, ex.Message); await Task.Delay(500 * attempt, stop); }
            catch (Exception ex)
            {
                log.EventFail("kafka", "dead-letter", "Message {Topic}[{Partition}]@{Offset} sent to dead-letter after 3 attempts: {Reason}", ex, LogLevel.Error, cr.Topic, cr.Partition.Value, cr.Offset.Value, ex.Message);
                var dead = new MessageEnvelope(Guid.NewGuid(), "DeadLetter", cr.Message.Value, null, DateTime.UtcNow);
                await producer.PublishAsync(Topics.DeadLetter, spec.GroupId, dead, stop);
            }
        }
    }
}
