using ECom.Contracts;
using ECom.Common.Caching;
using ECom.Inventory.Api.Application;
using ECom.Inventory.Api.Data;
using ECom.Inventory.Api.Domain;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace ECom.Tests.Unit;

public class StockServiceTests
{
    private static (StockService Svc, InventoryDb Db, Guid ProductId) Create(int onHand = 10, int reorder = 2)
    {
        var db = new InventoryDb(new DbContextOptionsBuilder<InventoryDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var pid = Guid.NewGuid();
        db.StockItems.Add(new StockItem { ProductId = pid, Sku = "SKU-1", Name = "Thing", QuantityOnHand = onHand, ReorderLevel = reorder });
        db.SaveChanges();
        var locks = new Mock<IRedisLock>();
        locks.Setup(l => l.AcquireAsync(It.IsAny<string>(), It.IsAny<TimeSpan>(), It.IsAny<TimeSpan>(), It.IsAny<CancellationToken>())).ReturnsAsync((IAsyncDisposable?)null);
        return (new StockService(db, locks.Object, NullLogger<StockService>.Instance), db, pid);
    }

    [Fact]
    public async Task Reserve_holds_stock_and_replies_InventoryReserved()
    {
        var (svc, db, pid) = Create();
        var r = await svc.ReserveAsync(Guid.NewGuid(), new[] { new StockLine(pid, 3) }, default);
        r.Success.Should().BeTrue();
        var s = await db.StockItems.SingleAsync(); s.Reserved.Should().Be(3); s.Available.Should().Be(7);
        db.OutboxMessages.Should().ContainSingle(m => m.Type == nameof(InventoryReserved) && m.Transport == "rabbit" && m.RoutingKey == Rabbit.KeyOrderReply);
    }

    [Fact]
    public async Task Reserve_more_than_available_fails_without_touching_stock()
    {
        var (svc, db, pid) = Create(onHand: 2);
        var r = await svc.ReserveAsync(Guid.NewGuid(), new[] { new StockLine(pid, 5) }, default);
        r.Success.Should().BeFalse();
        (await db.StockItems.SingleAsync()).Reserved.Should().Be(0);
        db.OutboxMessages.Local.Should().ContainSingle(m => m.Type == nameof(InventoryReservationFailed));   // enqueued; the message handler commits it
        db.Reservations.Should().BeEmpty();
    }

    [Fact]
    public async Task Reserve_is_idempotent_per_order()
    {
        var (svc, db, pid) = Create();
        var order = Guid.NewGuid();
        await svc.ReserveAsync(order, new[] { new StockLine(pid, 3) }, default);
        await svc.ReserveAsync(order, new[] { new StockLine(pid, 3) }, default);   // redelivered command
        (await db.StockItems.SingleAsync()).Reserved.Should().Be(3);
        (await db.Reservations.CountAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Same_product_twice_in_one_order_is_merged()
    {
        var (svc, db, pid) = Create();
        (await svc.ReserveAsync(Guid.NewGuid(), new[] { new StockLine(pid, 2), new StockLine(pid, 3) }, default)).Success.Should().BeTrue();
        (await db.StockItems.SingleAsync()).Reserved.Should().Be(5);
    }

    [Fact]
    public async Task Release_returns_the_reserved_quantity()
    {
        var (svc, db, pid) = Create(); var order = Guid.NewGuid();
        await svc.ReserveAsync(order, new[] { new StockLine(pid, 4) }, default);
        await svc.ReleaseAsync(order, "payment failed", default); await db.SaveChangesAsync();
        (await db.StockItems.SingleAsync()).Reserved.Should().Be(0);
        (await db.Reservations.SingleAsync()).Status.Should().Be(ReservationStatus.Released);
        db.OutboxMessages.Should().Contain(m => m.Type == nameof(InventoryReleased));
    }

    [Fact]
    public async Task Commit_moves_reserved_stock_out_of_on_hand()
    {
        var (svc, db, pid) = Create(); var order = Guid.NewGuid();
        await svc.ReserveAsync(order, new[] { new StockLine(pid, 4) }, default);
        await svc.CommitAsync(order, default); await db.SaveChangesAsync();
        var s = await db.StockItems.SingleAsync(); (s.QuantityOnHand, s.Reserved).Should().Be((6, 0));
    }

    [Fact]
    public async Task Restock_adds_returned_goods_back()
    {
        var (svc, db, pid) = Create();
        await svc.RestockAsync(Guid.NewGuid(), Guid.NewGuid(), new[] { new StockLine(pid, 2) }, default); await db.SaveChangesAsync();
        (await db.StockItems.SingleAsync()).QuantityOnHand.Should().Be(12);
        db.OutboxMessages.Should().Contain(m => m.Type == nameof(InventoryRestocked));
    }

    [Fact]
    public async Task StockLevelChanged_event_fires_and_low_stock_notifier_raises_an_audit_event()
    {
        var (svc, db, pid) = Create(onHand: 5, reorder: 3);
        var raised = new List<StockLevelChangedEventArgs>();
        var notifier = new LowStockNotifier(db, NullLogger<LowStockNotifier>.Instance);
        svc.StockLevelChanged += (_, e) => raised.Add(e);
        svc.StockLevelChanged += notifier.OnStockLevelChanged;
        await svc.ReserveAsync(Guid.NewGuid(), new[] { new StockLine(pid, 4) }, default);     // available 1 <= reorder level 3
        raised.Should().ContainSingle(e => e.Kind == "reserve" && e.Delta == -4);
        db.OutboxMessages.Should().Contain(m => m.Type == nameof(AuditEvent) && m.Payload.Contains("LowStock"));
        svc.StockLevelChanged -= notifier.OnStockLevelChanged;
    }

    [Fact]
    public async Task Concurrent_reservations_never_oversell()
    {
        // each task uses its own DbContext over the same in-memory store; the per-product process lock serialises them
        var name = Guid.NewGuid().ToString(); var pid = Guid.NewGuid();
        var opt = new DbContextOptionsBuilder<InventoryDb>().UseInMemoryDatabase(name).Options;
        await using (var seed = new InventoryDb(opt)) { seed.StockItems.Add(new StockItem { ProductId = pid, Sku = "S", Name = "N", QuantityOnHand = 5 }); await seed.SaveChangesAsync(); }
        var locks = new Mock<IRedisLock>(); locks.Setup(l => l.AcquireAsync(It.IsAny<string>(), It.IsAny<TimeSpan>(), It.IsAny<TimeSpan>(), It.IsAny<CancellationToken>())).ReturnsAsync((IAsyncDisposable?)null);
        var results = await Task.WhenAll(Enumerable.Range(0, 10).Select(async _ =>
        {
            await using var db = new InventoryDb(opt);
            return (await new StockService(db, locks.Object, NullLogger<StockService>.Instance).ReserveAsync(Guid.NewGuid(), new[] { new StockLine(pid, 1) }, default)).Success;
        }));
        results.Count(x => x).Should().Be(5);
        await using var check = new InventoryDb(opt); (await check.StockItems.SingleAsync()).Reserved.Should().Be(5);
    }
}
