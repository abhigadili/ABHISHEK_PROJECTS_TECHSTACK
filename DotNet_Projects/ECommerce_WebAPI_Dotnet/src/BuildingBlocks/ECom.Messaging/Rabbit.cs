using System.Text;
using System.Text.Json;
using ECom.Contracts;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

namespace ECom.Messaging;

public record RabbitConsumerSpec(string Queue);

/// <summary>Owns the RabbitMQ connection and declares the whole saga topology (idempotent).</summary>
public class RabbitConnection(IConfiguration cfg, ILogger<RabbitConnection> log) : IAsyncDisposable
{
    private IConnection? _conn; private readonly SemaphoreSlim _gate = new(1, 1);
    private IChannel? _pubChannel; private readonly SemaphoreSlim _pubGate = new(1, 1);

    public const int MaxRetries = 3;
    public const int RetryDelayMs = 3000;

    private static readonly (string Queue, string Exchange, string[] Keys)[] Queues =
    {
        (Rabbit.InventoryQueue, Rabbit.CommandsExchange, new[] { Rabbit.KeyReserveInventory, Rabbit.KeyReleaseInventory, Rabbit.KeyRestockInventory }),
        (Rabbit.PaymentQueue, Rabbit.CommandsExchange, new[] { Rabbit.KeyProcessPayment, Rabbit.KeyRefundPayment }),
        (Rabbit.ShippingQueue, Rabbit.CommandsExchange, new[] { Rabbit.KeyCreateShipment }),
        (Rabbit.OrderRepliesQueue, Rabbit.RepliesExchange, new[] { Rabbit.KeyOrderReply }),
    };

    public async Task<IConnection> GetAsync(CancellationToken ct = default)
    {
        if (_conn is { IsOpen: true }) return _conn;
        await _gate.WaitAsync(ct);
        try
        {
            if (_conn is { IsOpen: true }) return _conn;
            var f = new ConnectionFactory
            {
                HostName = cfg["RabbitMq:Host"] ?? "localhost", Port = int.Parse(cfg["RabbitMq:Port"] ?? "26672"),
                UserName = cfg["RabbitMq:User"] ?? "guest", Password = cfg["RabbitMq:Password"] ?? "guest",
                AutomaticRecoveryEnabled = true, ClientProvidedName = cfg["Service:Name"] ?? "ecom"
            };
            _conn = await f.CreateConnectionAsync(ct);
            await using var ch = await _conn.CreateChannelAsync(cancellationToken: ct);
            await DeclareTopologyAsync(ch, ct);
            log.EventOk("rabbitmq", "connect", "Connected to RabbitMQ and declared topology");
            return _conn;
        }
        finally { _gate.Release(); }
    }

    /// <summary>exchanges -> queues (+ .retry queue with TTL that dead-letters back, + .dlq) -> bindings.</summary>
    public static async Task DeclareTopologyAsync(IChannel ch, CancellationToken ct)
    {
        await ch.ExchangeDeclareAsync(Rabbit.CommandsExchange, ExchangeType.Direct, durable: true, cancellationToken: ct);
        await ch.ExchangeDeclareAsync(Rabbit.RepliesExchange, ExchangeType.Direct, durable: true, cancellationToken: ct);
        foreach (var (q, ex, keys) in Queues)
        {
            await ch.QueueDeclareAsync(q, durable: true, exclusive: false, autoDelete: false, cancellationToken: ct);
            await ch.QueueDeclareAsync(q + ".retry", durable: true, exclusive: false, autoDelete: false, arguments: new Dictionary<string, object?>
            { ["x-message-ttl"] = RetryDelayMs, ["x-dead-letter-exchange"] = "", ["x-dead-letter-routing-key"] = q }, cancellationToken: ct);
            await ch.QueueDeclareAsync(q + ".dlq", durable: true, exclusive: false, autoDelete: false, cancellationToken: ct);
            foreach (var k in keys) await ch.QueueBindAsync(q, ex, k, cancellationToken: ct);
        }
    }

    /// <summary>Publisher with confirms (broker acks each message). Serialized because a channel is not thread-safe.</summary>
    public async Task PublishAsync(string exchange, string routingKey, MessageEnvelope env, CancellationToken ct)
    {
        var conn = await GetAsync(ct);
        await _pubGate.WaitAsync(ct);
        try
        {
            _pubChannel ??= await conn.CreateChannelAsync(new CreateChannelOptions(publisherConfirmationsEnabled: true, publisherConfirmationTrackingEnabled: true), ct);
            if (_pubChannel.IsClosed) _pubChannel = await conn.CreateChannelAsync(new CreateChannelOptions(true, true), ct);
            var props = new BasicProperties { Persistent = true, ContentType = "application/json", MessageId = env.Id.ToString(), Type = env.Type, CorrelationId = env.CorrelationId };
            await _pubChannel.BasicPublishAsync(exchange, routingKey, false, props, Encoding.UTF8.GetBytes(JsonSerializer.Serialize(env)), ct);
            log.EventOk("rabbitmq", "publish", "Published {MessageType} {MessageId} to {Exchange}/{RoutingKey} (confirmed)", env.Type, env.Id, exchange, routingKey);
        }
        catch (Exception ex) { log.EventFail("rabbitmq", "publish", "Publish of {MessageType} {MessageId} to {Exchange}/{RoutingKey} failed: {Reason}", ex, LogLevel.Warning, env.Type, env.Id, exchange, routingKey, ex.Message); throw; }
        finally { _pubGate.Release(); }
    }

    public async ValueTask DisposeAsync() { if (_conn is not null) await _conn.CloseAsync(); }
}

/// <summary>Consumes one queue with manual acks. Failures: retry via the .retry queue (TTL) up to 3 times, then park in .dlq.</summary>
public class RabbitConsumerHost(RabbitConsumerSpec spec, RabbitConnection rabbit, MessageRouter router, ILogger<RabbitConsumerHost> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        while (!stop.IsCancellationRequested)
        {
            try
            {
                var conn = await rabbit.GetAsync(stop);
                var ch = await conn.CreateChannelAsync(cancellationToken: stop);
                await ch.BasicQosAsync(0, 10, false, stop);
                var consumer = new AsyncEventingBasicConsumer(ch);
                consumer.ReceivedAsync += async (_, ea) => await OnMessage(ch, ea, stop);
                await ch.BasicConsumeAsync(spec.Queue, autoAck: false, consumer, stop);
                log.EventOk("rabbitmq", "consumer-start", "Consumer started on {Queue}", spec.Queue);
                while (!stop.IsCancellationRequested && ch.IsOpen) await Task.Delay(2000, stop);
            }
            catch (OperationCanceledException) { }
            catch (Exception ex) { log.EventFail("rabbitmq", "consumer-loop", "Broker not available for {Queue}: {Reason}. Retrying in 5s", null, LogLevel.Warning, spec.Queue, ex.Message); await Task.Delay(5000, stop); }
        }
    }

    private async Task OnMessage(IChannel ch, BasicDeliverEventArgs ea, CancellationToken stop)
    {
        try
        {
            var env = JsonSerializer.Deserialize<MessageEnvelope>(Encoding.UTF8.GetString(ea.Body.Span))!;
            await router.DispatchAsync(env, spec.Queue, stop);
            await ch.BasicAckAsync(ea.DeliveryTag, false, stop);
            log.EventOk("rabbitmq", "consume", "Consumed {MessageType} {MessageId} from {Queue}", env.Type, env.Id, spec.Queue);
        }
        catch (Exception ex)
        {
            var retries = ea.BasicProperties.Headers?.TryGetValue("x-retry", out var v) == true && v is int i ? i : 0;
            var target = retries < RabbitConnection.MaxRetries ? spec.Queue + ".retry" : spec.Queue + ".dlq";
            log.EventFail("rabbitmq", target.EndsWith(".dlq") ? "dead-letter" : "retry", "Message failed on {Queue} (attempt {Attempt}); routing to {Target}: {Reason}", ex, target.EndsWith(".dlq") ? LogLevel.Error : LogLevel.Warning, spec.Queue, retries + 1, target, ex.Message);
            var props = new BasicProperties { Persistent = true, ContentType = "application/json", MessageId = ea.BasicProperties.MessageId, Type = ea.BasicProperties.Type, Headers = new Dictionary<string, object?> { ["x-retry"] = retries + 1, ["x-error"] = ex.Message.Length > 200 ? ex.Message[..200] : ex.Message } };
            await ch.BasicPublishAsync("", target, false, props, ea.Body, stop);
            await ch.BasicAckAsync(ea.DeliveryTag, false, stop);
        }
    }
}
