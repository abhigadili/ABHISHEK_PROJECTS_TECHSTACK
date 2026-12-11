using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Order.Api.Application;
using ECom.Order.Api.Data;
using ECom.Order.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Order.Api.Messaging;

// ---- RabbitMQ saga replies (queue order.saga.replies). Each handler feeds the orchestrator; the router saves once. ----
public class InventoryReservedHandler(SagaOrchestrator s) : IMessageHandler<InventoryReserved>
{ public Task HandleAsync(InventoryReserved m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.InventoryReserved), ct); }

public class InventoryReservationFailedHandler(SagaOrchestrator s) : IMessageHandler<InventoryReservationFailed>
{ public Task HandleAsync(InventoryReservationFailed m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.InventoryReservationFailed, m.Reason), ct); }

public class PaymentSucceededHandler(SagaOrchestrator s) : IMessageHandler<PaymentSucceeded>
{ public Task HandleAsync(PaymentSucceeded m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.PaymentSucceeded, TransactionRef: m.TransactionRef), ct); }

public class PaymentFailedHandler(SagaOrchestrator s) : IMessageHandler<PaymentFailed>
{ public Task HandleAsync(PaymentFailed m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.PaymentFailed, m.Reason), ct); }

public class ShipmentCreatedHandler(SagaOrchestrator s) : IMessageHandler<ShipmentCreated>
{ public Task HandleAsync(ShipmentCreated m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.ShipmentCreated, Tracking: m.TrackingNumber, Carrier: m.Carrier), ct); }

public class ShipmentFailedHandler(SagaOrchestrator s) : IMessageHandler<ShipmentFailed>
{ public Task HandleAsync(ShipmentFailed m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.ShipmentFailed, m.Reason), ct); }

public class InventoryReleasedHandler(SagaOrchestrator s) : IMessageHandler<InventoryReleased>
{ public Task HandleAsync(InventoryReleased m, CancellationToken ct) => s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.InventoryReleased), ct); }

/// <summary>PaymentRefunded belongs either to the order saga (compensation, ReturnId null) or to a return saga.</summary>
public class PaymentRefundedHandler(SagaOrchestrator s, ReturnOrchestrator r) : IMessageHandler<PaymentRefunded>
{
    public Task HandleAsync(PaymentRefunded m, CancellationToken ct) =>
        m.ReturnId is { } id ? r.ApplyAsync(id, ReturnEvent.PaymentRefunded, ct) : s.HandleAsync(new SagaReply(m.OrderId, SagaEvent.PaymentRefunded), ct);
}

public class PaymentRefundFailedHandler(ReturnOrchestrator r, ILogger<PaymentRefundFailedHandler> log) : IMessageHandler<PaymentRefundFailed>
{
    public Task HandleAsync(PaymentRefundFailed m, CancellationToken ct)
    {
        log.EventFail("payment", "refund", "Refund failed for order {OrderId}: {Reason}", null, LogLevel.Error, m.OrderId, m.Reason);
        return m.ReturnId is { } id ? r.ApplyAsync(id, ReturnEvent.PaymentRefundFailed, ct, m.Reason) : Task.CompletedTask;
    }
}

public class InventoryRestockedHandler(ReturnOrchestrator r) : IMessageHandler<InventoryRestocked>
{ public Task HandleAsync(InventoryRestocked m, CancellationToken ct) => r.ApplyAsync(m.ReturnId, ReturnEvent.InventoryRestocked, ct); }

/// <summary>Kafka shipping-events -> keep the order status in step with the shipment.</summary>
public class ShipmentStatusChangedHandler(OrderDb db) : IMessageHandler<ShipmentStatusChanged>
{
    public async Task HandleAsync(ShipmentStatusChanged m, CancellationToken ct)
    {
        var o = await db.Orders.FirstOrDefaultAsync(x => x.Id == m.OrderId, ct);
        if (o is null) return;
        if (m.Status == "Shipped" && o.Status == OrderStatus.Confirmed) o.Status = OrderStatus.Shipped;
        else if (m.Status == "Delivered" && o.Status is OrderStatus.Shipped or OrderStatus.Confirmed) { o.Status = OrderStatus.Delivered; o.DeliveredAt = DateTime.UtcNow; }
    }
}
