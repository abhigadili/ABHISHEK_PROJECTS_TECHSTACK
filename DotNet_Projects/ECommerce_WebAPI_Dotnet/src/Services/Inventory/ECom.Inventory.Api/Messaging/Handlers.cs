using ECom.Contracts;
using ECom.Inventory.Api.Application;
using ECom.Inventory.Api.Data;
using ECom.Inventory.Api.Domain;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;

namespace ECom.Inventory.Api.Messaging;

/// <summary>Kafka product-events: every new product gets a stock record (event-driven data propagation).</summary>
public class ProductCreatedHandler(InventoryDb db) : IMessageHandler<ProductCreated>
{
    public async Task HandleAsync(ProductCreated m, CancellationToken ct)
    {
        if (await db.StockItems.AnyAsync(s => s.ProductId == m.ProductId, ct)) return;
        db.StockItems.Add(new StockItem { ProductId = m.ProductId, Sku = m.Sku, Name = m.Name, QuantityOnHand = m.InitialStock, ReorderLevel = m.ReorderLevel });
        db.StockMovements.Add(new StockMovement { ProductId = m.ProductId, Delta = m.InitialStock, Kind = "initial", Reference = m.Sku });
    }
}

public class ProductUpdatedHandler(InventoryDb db) : IMessageHandler<ProductUpdated>
{
    public async Task HandleAsync(ProductUpdated m, CancellationToken ct)
    {
        var s = await db.StockItems.FirstOrDefaultAsync(x => x.ProductId == m.ProductId, ct);
        if (s is not null) s.Name = m.Name;
    }
}

/// <summary>RabbitMQ saga command: reserve stock for an order.</summary>
public class ReserveInventoryHandler(StockService stock, LowStockNotifier notifier) : IMessageHandler<ReserveInventoryCommand>
{
    public async Task HandleAsync(ReserveInventoryCommand m, CancellationToken ct)
    {
        stock.StockLevelChanged += notifier.OnStockLevelChanged;          // subscribe
        try { await stock.ReserveAsync(m.OrderId, m.Items, ct); }
        finally { stock.StockLevelChanged -= notifier.OnStockLevelChanged; }   // always unsubscribe
    }
}

public class ReleaseInventoryHandler(StockService stock) : IMessageHandler<ReleaseInventoryCommand>
{
    public Task HandleAsync(ReleaseInventoryCommand m, CancellationToken ct) => stock.ReleaseAsync(m.OrderId, m.Reason, ct);
}

public class RestockInventoryHandler(StockService stock) : IMessageHandler<RestockInventoryCommand>
{
    public Task HandleAsync(RestockInventoryCommand m, CancellationToken ct) => stock.RestockAsync(m.ReturnId, m.OrderId, m.Items, ct);
}

/// <summary>Kafka order-events: confirmed order -> commit the reservation (stock physically leaves).</summary>
public class OrderConfirmedHandler(StockService stock) : IMessageHandler<OrderConfirmed>
{
    public Task HandleAsync(OrderConfirmed m, CancellationToken ct) => stock.CommitAsync(m.OrderId, ct);
}
