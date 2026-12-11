using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Order.Api.Data;
using ECom.Order.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Order.Api.Application;

public record SagaReply(Guid OrderId, SagaEvent Event, string? Reason = null, string? TransactionRef = null, string? Tracking = null, string? Carrier = null);

/// <summary>Order saga ORCHESTRATOR: applies the pure state machine and turns its actions into outbox commands (RabbitMQ) / events (Kafka).
/// All state changes + outgoing messages are saved atomically by the caller (message router or timeout service).</summary>
public class SagaOrchestrator(OrderDb db, ILogger<SagaOrchestrator> log)
{
    private static MessageRoute Cmd(string key) => MessageRoute.Rabbit(Rabbit.CommandsExchange, key);

    public async Task HandleAsync(SagaReply reply, CancellationToken ct)
    {
        var saga = await db.Sagas.FirstOrDefaultAsync(s => s.OrderId == reply.OrderId, ct);
        var order = await db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == reply.OrderId, ct);
        if (saga is null || order is null) { log.EventFail("saga", "unknown-order", "Saga reply {SagaEvent} for unknown order {OrderId}", null, LogLevel.Warning, reply.Event, reply.OrderId); return; }

        var step = OrderSagaMachine.Handle(saga.State, reply.Event);
        var compensating = reply.Event.ToString().Contains("Fail", StringComparison.OrdinalIgnoreCase) || step.Next.ToString().Contains("Compens", StringComparison.OrdinalIgnoreCase) || step.Next.ToString().Contains("Cancel", StringComparison.OrdinalIgnoreCase) || step.Next.ToString().Contains("Fail", StringComparison.OrdinalIgnoreCase);
        if (compensating) log.EventFail("saga", "transition", "SAGA {OrderNumber}: {From} --{SagaEvent}--> {To} [{Actions}]", null, LogLevel.Warning, order.OrderNumber, saga.State, reply.Event, step.Next, string.Join(",", step.Actions));
        else log.EventOk("saga", "transition", "SAGA {OrderNumber}: {From} --{SagaEvent}--> {To} [{Actions}]", order.OrderNumber, saga.State, reply.Event, step.Next, string.Join(",", step.Actions));
        if (step.Next == saga.State && step.Actions.Count == 0) return;

        if (reply.TransactionRef is not null) order.TransactionRef = reply.TransactionRef;
        if (reply.Tracking is not null) { order.TrackingNumber = reply.Tracking; order.Carrier = reply.Carrier; }
        if (reply.Reason is not null) order.FailureReason = reply.Reason;

        saga.History = Trim((saga.History ?? "") + $"{(saga.History is null ? "" : " > ")}{saga.State}[{reply.Event}]");
        saga.State = step.Next; saga.LastUpdatedAt = DateTime.UtcNow;

        foreach (var action in step.Actions)
            switch (action)
            {
                case SagaAction.SendProcessPayment:
                    db.Enqueue(new ProcessPaymentCommand(order.Id, order.UserId, order.Total, order.PaymentMethod, saga.PaymentToken), Cmd(Rabbit.KeyProcessPayment));
                    saga.PaymentToken = null; break;
                case SagaAction.SendCreateShipment:
                    var a = order.ShippingAddress;
                    db.Enqueue(new CreateShipmentCommand(order.Id, order.UserId, new ShippingAddress(a.FullName, a.Line1, a.Line2, a.City, a.State, a.PostalCode, a.Country, a.Phone), order.ShippingMethod, order.TotalQuantity), Cmd(Rabbit.KeyCreateShipment)); break;
                case SagaAction.SendReleaseInventory:
                    db.Enqueue(new ReleaseInventoryCommand(order.Id, order.FailureReason ?? "saga compensation"), Cmd(Rabbit.KeyReleaseInventory)); break;
                case SagaAction.SendRefundPayment:
                    db.Enqueue(new RefundPaymentCommand(order.Id, null, order.Total, order.FailureReason ?? "saga compensation"), Cmd(Rabbit.KeyRefundPayment)); break;
                case SagaAction.ConfirmOrder:
                    order.Status = OrderStatus.Confirmed; order.ConfirmedAt = DateTime.UtcNow;
                    db.Enqueue(new OrderConfirmed(order.Id, order.OrderNumber, order.UserId, order.UserEmail, order.Total, order.CouponCode), MessageRoute.Kafka(Topics.OrderEvents, order.Id.ToString())); break;
                case SagaAction.CancelOrder:
                    order.Status = OrderStatus.Cancelled;
                    db.Enqueue(new OrderCancelled(order.Id, order.OrderNumber, order.UserId, order.UserEmail, order.FailureReason ?? "Order could not be completed"), MessageRoute.Kafka(Topics.OrderEvents, order.Id.ToString())); break;
            }
    }

    private static string Trim(string s) => s.Length <= 480 ? s : "…" + s[^470..];
}

/// <summary>Return/refund saga driver.</summary>
public class ReturnOrchestrator(OrderDb db, ILogger<ReturnOrchestrator> log)
{
    public async Task ApplyAsync(Guid returnId, ReturnEvent ev, CancellationToken ct, string? note = null)
    {
        var r = await db.Returns.Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == returnId, ct);
        if (r is null) { log.EventFail("saga", "unknown-return", "Return event {ReturnEvent} for unknown return {ReturnId}", null, LogLevel.Warning, ev, returnId); return; }
        var step = ReturnSagaMachine.Handle(r.Status, ev);
        if (step.Next == r.Status) return;
        log.EventOk("saga", "return-transition", "RETURN {ReturnId}: {From} --{ReturnEvent}--> {To}", r.Id, r.Status, ev, step.Next);
        r.Status = step.Next; if (note is not null) r.DecisionNote = note;

        foreach (var a in step.Actions)
            switch (a)
            {
                case ReturnAction.SendRefundPayment:
                    db.Enqueue(new RefundPaymentCommand(r.OrderId, r.Id, r.RefundAmount, r.IsCancellation ? "Order cancelled" : "Customer return"), MessageRoute.Rabbit(Rabbit.CommandsExchange, Rabbit.KeyRefundPayment)); break;
                case ReturnAction.SendRestock:
                    db.Enqueue(new RestockInventoryCommand(r.Id, r.OrderId, r.Items.Select(i => new StockLine(i.ProductId, i.Quantity)).ToArray()), MessageRoute.Rabbit(Rabbit.CommandsExchange, Rabbit.KeyRestockInventory)); break;
                case ReturnAction.PublishCompleted:
                    var order = await db.Orders.Include(o => o.Items).FirstAsync(o => o.Id == r.OrderId, ct);
                    foreach (var ri in r.Items) { var oi = order.Items.First(i => i.Id == ri.OrderItemId); oi.ReturnedQuantity += ri.Quantity; }
                    order.Status = r.IsCancellation ? OrderStatus.Cancelled : order.Items.All(i => i.ReturnedQuantity >= i.Quantity) ? OrderStatus.Returned : OrderStatus.PartiallyReturned;
                    db.Enqueue(new ReturnCompleted(r.Id, r.OrderId, r.OrderNumber, r.UserId, r.UserEmail, r.RefundAmount), MessageRoute.Kafka(Topics.OrderEvents, r.OrderId.ToString())); break;
            }
    }
}
