using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using System.Collections.Concurrent;
using ECom.Common.Caching;
using ECom.Contracts;
using ECom.Inventory.Api.Data;
using ECom.Inventory.Api.Domain;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;

namespace ECom.Inventory.Api.Application;

/// <summary>Plain C# event args: raised whenever a stock level changes (in-process Observer; broker events are separate).</summary>
public class StockLevelChangedEventArgs(StockItem item, int delta, string kind) : EventArgs
{
    public StockItem Item { get; } = item; public int Delta { get; } = delta; public string Kind { get; } = kind;
}

public record ReserveOutcome(bool Success, string? Reason);

/// <summary>All stock mutations. Reservation correctness = per-product lock (in-process semaphore + Redis lock) + optimistic concurrency token.</summary>
public class StockService(InventoryDb db, IRedisLock redisLock, ILogger<StockService> log)
{
    // collections: one SemaphoreSlim per product for this process
    private static readonly ConcurrentDictionary<Guid, SemaphoreSlim> ProcessLocks = new();

    public event EventHandler<StockLevelChangedEventArgs>? StockLevelChanged;      // C# event
    private void Raise(StockItem i, int delta, string kind) => StockLevelChanged?.Invoke(this, new StockLevelChangedEventArgs(i, delta, kind));

    public async Task<ReserveOutcome> ReserveAsync(Guid orderId, IReadOnlyList<StockLine> lines, CancellationToken ct)
    {
        var existing = await db.Reservations.FirstOrDefaultAsync(r => r.OrderId == orderId, ct);
        if (existing is not null)                                                      // idempotent redelivery
        {
            Reply(existing.Status != ReservationStatus.Released, orderId, "Reservation already released");
            return new(existing.Status != ReservationStatus.Released, null);
        }

        var merged = lines.GroupBy(l => l.ProductId).Select(g => new StockLine(g.Key, g.Sum(x => x.Quantity))).OrderBy(l => l.ProductId).ToList();  // lock order = no deadlocks
        var releasers = new List<IAsyncDisposable>(); var held = new List<SemaphoreSlim>();
        try
        {
            foreach (var l in merged)
            {
                var sem = ProcessLocks.GetOrAdd(l.ProductId, _ => new SemaphoreSlim(1, 1));
                await sem.WaitAsync(ct); held.Add(sem);
                try { if (await redisLock.AcquireAsync("stock:" + l.ProductId, TimeSpan.FromSeconds(10), TimeSpan.FromSeconds(5), ct) is { } r) releasers.Add(r); }
                catch (Exception ex) { log.EventFail("inventory", "redis-lock", "Redis lock unavailable ({Reason}); relying on optimistic concurrency", null, LogLevel.Warning, ex.Message); }
            }

            var ids = merged.Select(l => l.ProductId).ToList();
            var items = await db.StockItems.Where(s => ids.Contains(s.ProductId)).ToDictionaryAsync(s => s.ProductId, ct);
            foreach (var l in merged)
            {
                if (!items.TryGetValue(l.ProductId, out var s)) { Reply(false, orderId, $"Product {l.ProductId} has no stock record"); return new(false, "unknown product"); }
                if (s.Available < l.Quantity) { Reply(false, orderId, $"Insufficient stock for {s.Sku}: requested {l.Quantity}, available {s.Available}"); return new(false, "insufficient"); }
            }

            var res = new Reservation { OrderId = orderId, Status = ReservationStatus.Reserved };
            foreach (var l in merged)
            {
                var s = items[l.ProductId]; s.Reserved += l.Quantity;
                res.Lines.Add(new ReservationLine { ProductId = l.ProductId, Quantity = l.Quantity });
                db.StockMovements.Add(new StockMovement { ProductId = l.ProductId, Delta = -l.Quantity, Kind = "reserve", Reference = orderId.ToString() });
                Raise(s, -l.Quantity, "reserve");
            }
            db.Reservations.Add(res);
            Reply(true, orderId, null);
            await db.SaveChangesAsync(ct);          // committed WHILE the locks are still held
            return new(true, null);
        }
        finally
        {
            foreach (var r in releasers) await r.DisposeAsync();
            foreach (var s in held) s.Release();
        }
    }

    public async Task ReleaseAsync(Guid orderId, string reason, CancellationToken ct)
    {
        var res = await db.Reservations.Include(r => r.Lines).FirstOrDefaultAsync(r => r.OrderId == orderId, ct);
        if (res is not null && res.Status == ReservationStatus.Reserved)
        {
            var ids = res.Lines.Select(l => l.ProductId).ToList();
            var items = await db.StockItems.Where(s => ids.Contains(s.ProductId)).ToDictionaryAsync(s => s.ProductId, ct);
            foreach (var l in res.Lines)
            {
                items[l.ProductId].Reserved -= l.Quantity;
                db.StockMovements.Add(new StockMovement { ProductId = l.ProductId, Delta = l.Quantity, Kind = "release", Reference = orderId.ToString(), Reason = reason });
                Raise(items[l.ProductId], l.Quantity, "release");
            }
            res.Status = ReservationStatus.Released;
        }
        db.Enqueue(new InventoryReleased(orderId), MessageRoute.Rabbit(Rabbit.RepliesExchange, Rabbit.KeyOrderReply));
    }

    /// <summary>Order confirmed: the reserved goods physically leave stock.</summary>
    public async Task CommitAsync(Guid orderId, CancellationToken ct)
    {
        var res = await db.Reservations.Include(r => r.Lines).FirstOrDefaultAsync(r => r.OrderId == orderId, ct);
        if (res is null || res.Status != ReservationStatus.Reserved) return;
        var ids = res.Lines.Select(l => l.ProductId).ToList();
        var items = await db.StockItems.Where(s => ids.Contains(s.ProductId)).ToDictionaryAsync(s => s.ProductId, ct);
        foreach (var l in res.Lines)
        {
            var s = items[l.ProductId]; s.Reserved -= l.Quantity; s.QuantityOnHand -= l.Quantity;
            db.StockMovements.Add(new StockMovement { ProductId = l.ProductId, Delta = 0, Kind = "commit", Reference = orderId.ToString(), Reason = $"-{l.Quantity} on hand" });
            Raise(s, -l.Quantity, "commit");
        }
        res.Status = ReservationStatus.Committed;
    }

    public async Task RestockAsync(Guid returnId, Guid orderId, IReadOnlyList<StockLine> lines, CancellationToken ct)
    {
        var ids = lines.Select(l => l.ProductId).ToList();
        var items = await db.StockItems.Where(s => ids.Contains(s.ProductId)).ToDictionaryAsync(s => s.ProductId, ct);
        foreach (var l in lines.Where(l => items.ContainsKey(l.ProductId)))
        {
            items[l.ProductId].QuantityOnHand += l.Quantity;
            db.StockMovements.Add(new StockMovement { ProductId = l.ProductId, Delta = l.Quantity, Kind = "restock", Reference = returnId.ToString(), Reason = "customer return" });
            Raise(items[l.ProductId], l.Quantity, "restock");
        }
        db.Enqueue(new InventoryRestocked(returnId, orderId), MessageRoute.Rabbit(Rabbit.RepliesExchange, Rabbit.KeyOrderReply));
    }

    private void Reply(bool ok, Guid orderId, string? reason)
    {
        if (ok) log.EventOk("inventory", "reserve", "Stock reserved for order {OrderId}", orderId);
        else log.EventFail("inventory", "reserve", "Stock reservation failed for order {OrderId}: {Reason}", null, LogLevel.Warning, orderId, reason);
        db.Enqueue(ok ? new InventoryReserved(orderId) : new InventoryReservationFailed(orderId, reason ?? "failed"), MessageRoute.Rabbit(Rabbit.RepliesExchange, Rabbit.KeyOrderReply));
    }
}

/// <summary>Event subscriber: emits an audit/alert message when stock drops to or below the reorder level.</summary>
public class LowStockNotifier(InventoryDb db, ILogger<LowStockNotifier> log)
{
    public void OnStockLevelChanged(object? sender, StockLevelChangedEventArgs e)
    {
        if (e.Item.Available > e.Item.ReorderLevel) return;
        log.LogWarning("{EventCategory:l}/{EventAction:l} {EventOutcome:l}: LOW STOCK {Sku}: available {Avail} (reorder level {Level})", "inventory", "low-stock", "failure", e.Item.Sku, e.Item.Available, e.Item.ReorderLevel);
        db.Enqueue(new AuditEvent("inventory", "LowStock", e.Item.ProductId.ToString(), null, $"{e.Item.Sku} available={e.Item.Available} reorderLevel={e.Item.ReorderLevel}"),
            MessageRoute.Kafka(Topics.AuditEvents, e.Item.ProductId.ToString()));
    }
}
