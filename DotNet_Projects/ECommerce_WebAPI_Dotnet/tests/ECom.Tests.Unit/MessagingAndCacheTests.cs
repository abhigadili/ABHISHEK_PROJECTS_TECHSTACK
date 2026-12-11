using ECom.Common.Caching;
using ECom.Contracts;
using ECom.Inventory.Api.Data;
using ECom.Messaging;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System.Text.Json;
using Xunit;

namespace ECom.Tests.Unit;

public class CountingHandler : IMessageHandler<ProductUpdated>
{
    public static int Calls;
    public Task HandleAsync(ProductUpdated m, CancellationToken ct) { Interlocked.Increment(ref Calls); return Task.CompletedTask; }
}

public class MessageRouterTests
{
    private static (MessageRouter Router, ServiceProvider Sp) Create()
    {
        var name = Guid.NewGuid().ToString();
        var sc = new ServiceCollection();
        sc.AddDbContext<InventoryDb>(o => o.UseInMemoryDatabase(name));
        sc.AddScoped<IOutboxDbContext>(sp => sp.GetRequiredService<InventoryDb>());
        sc.AddScoped<IMessageHandler<ProductUpdated>, CountingHandler>();
        sc.AddSingleton<MessageTypeRegistry>();
        var sp = sc.BuildServiceProvider();
        return (new MessageRouter(sp.GetRequiredService<IServiceScopeFactory>(), sp.GetRequiredService<MessageTypeRegistry>(), NullLogger<MessageRouter>.Instance), sp);
    }

    [Fact]
    public async Task Inbox_makes_consumers_idempotent_per_message_id_and_consumer()
    {
        var (router, sp) = Create(); CountingHandler.Calls = 0;
        var msg = new ProductUpdated(Guid.NewGuid(), "N", 10, true);
        var env = new MessageEnvelope(msg.MessageId, nameof(ProductUpdated), JsonSerializer.Serialize(msg), "corr-1", DateTime.UtcNow);

        await router.DispatchAsync(env, "consumer-a", default);
        await router.DispatchAsync(env, "consumer-a", default);          // duplicate delivery
        CountingHandler.Calls.Should().Be(1);
        await router.DispatchAsync(env, "consumer-b", default);          // different consumer group -> processed again
        CountingHandler.Calls.Should().Be(2);

        using var scope = sp.CreateScope();
        (await scope.ServiceProvider.GetRequiredService<InventoryDb>().InboxMessages.CountAsync()).Should().Be(2);
    }

    [Fact]
    public async Task Unknown_message_types_and_messages_without_handlers_are_ignored()
    {
        var (router, sp) = Create();
        await router.DispatchAsync(new MessageEnvelope(Guid.NewGuid(), "NoSuchType", "{}", null, DateTime.UtcNow), "c", default);
        var other = new ProductDeleted(Guid.NewGuid());
        await router.DispatchAsync(new MessageEnvelope(other.MessageId, nameof(ProductDeleted), JsonSerializer.Serialize(other), null, DateTime.UtcNow), "c", default);
        using var scope = sp.CreateScope();
        (await scope.ServiceProvider.GetRequiredService<InventoryDb>().InboxMessages.CountAsync()).Should().Be(0);
    }

    [Fact]
    public void Outbox_Enqueue_serialises_the_message_with_its_route_and_correlation_id()
    {
        using var db = new InventoryDb(new DbContextOptionsBuilder<InventoryDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var m = new OrderCancelled(Guid.NewGuid(), "ORD-1", Guid.NewGuid(), "a@b.c", "why") { CorrelationId = "corr-9" };
        db.Enqueue(m, MessageRoute.Kafka(Topics.OrderEvents, "key-1"));
        var row = db.OutboxMessages.Local.Single();
        (row.Transport, row.Destination, row.RoutingKey, row.Type, row.CorrelationId).Should().Be(("kafka", Topics.OrderEvents, "key-1", nameof(OrderCancelled), "corr-9"));
        JsonSerializer.Deserialize<OrderCancelled>(row.Payload)!.Reason.Should().Be("why");
        row.Id.Should().Be(m.MessageId);
    }

    [Fact]
    public void Every_contract_message_is_discoverable_by_name()
    {
        var reg = new MessageTypeRegistry();
        foreach (var t in new[] { typeof(OrderPlaced), typeof(PaymentSucceeded), typeof(ReserveInventoryCommand), typeof(ShipmentCreated), typeof(UserRegistered), typeof(AuditEvent) })
            reg.TryGet(t.Name, out var found).Should().BeTrue(); 
        reg.TryGet("nope", out _).Should().BeFalse();
    }
}

public class TwoLevelCacheTests
{
    [Fact]
    public async Task Value_is_loaded_once_then_served_from_L1_then_from_L2_after_L1_eviction()
    {
        var l2 = new MemoryDistributedCache(Options.Create(new MemoryDistributedCacheOptions()));
        var l1a = new MemoryCache(new MemoryCacheOptions()); var calls = 0;
        Task<string?> Factory() { calls++; return Task.FromResult<string?>("value"); }
        var cacheA = new TwoLevelCache(l1a, l2, NullLogger<TwoLevelCache>.Instance);
        (await cacheA.GetOrCreateAsync("k", Factory, TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(5))).Should().Be("value");
        (await cacheA.GetOrCreateAsync("k", Factory, TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(5))).Should().Be("value");
        calls.Should().Be(1);

        var cacheB = new TwoLevelCache(new MemoryCache(new MemoryCacheOptions()), l2, NullLogger<TwoLevelCache>.Instance);   // "another instance": empty L1, shared L2
        (await cacheB.GetOrCreateAsync("k", Factory, TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(5))).Should().Be("value");
        calls.Should().Be(1);

        await cacheB.RemoveAsync("k");
        (await cacheB.GetOrCreateAsync("k", Factory, TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(5))).Should().Be("value");
        calls.Should().Be(2);
    }

    [Fact]
    public async Task Null_results_are_not_cached()
    {
        var cache = new TwoLevelCache(new MemoryCache(new MemoryCacheOptions()), new MemoryDistributedCache(Options.Create(new MemoryDistributedCacheOptions())), NullLogger<TwoLevelCache>.Instance);
        var calls = 0;
        await cache.GetOrCreateAsync<string>("n", () => { calls++; return Task.FromResult<string?>(null); }, TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(1));
        await cache.GetOrCreateAsync<string>("n", () => { calls++; return Task.FromResult<string?>(null); }, TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(1));
        calls.Should().Be(2);
    }
}
