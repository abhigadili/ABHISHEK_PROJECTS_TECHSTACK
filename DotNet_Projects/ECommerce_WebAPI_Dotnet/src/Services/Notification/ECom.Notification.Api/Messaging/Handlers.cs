using ECom.Contracts;
using ECom.Messaging;
using ECom.Notification.Api.Application;
using ECom.Notification.Api.Data;
using ECom.Notification.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Notification.Api.Messaging;

public class UserRegisteredHandler(NotificationDb db, NotificationService n) : IMessageHandler<UserRegistered>
{
    public async Task HandleAsync(UserRegistered m, CancellationToken ct)
    {
        if (!await db.Contacts.AnyAsync(c => c.UserId == m.UserId, ct)) db.Contacts.Add(new UserContact { UserId = m.UserId, Email = m.Email, Name = $"{m.FirstName} {m.LastName}" });
        n.Dispatch(new(m.UserId, m.Email, "UserRegistered", "Welcome to ECom!", $"Hi {m.FirstName}, your account '{m.UserName}' is ready."), "email");
    }
}

public class OrderPlacedHandler(NotificationService n) : IMessageHandler<OrderPlaced>
{
    public Task HandleAsync(OrderPlaced m, CancellationToken ct)
    { n.Dispatch(new(m.UserId, m.UserEmail, "OrderPlaced", $"We received your order {m.OrderNumber}", $"Total {m.Total:0.00}. We are checking stock and payment."), "inapp"); return Task.CompletedTask; }
}

public class OrderConfirmedHandler(NotificationService n) : IMessageHandler<OrderConfirmed>
{
    public Task HandleAsync(OrderConfirmed m, CancellationToken ct)
    { n.Dispatch(new(m.UserId, m.UserEmail, "OrderConfirmed", $"Order {m.OrderNumber} confirmed", $"Thank you! Your payment of {m.Total:0.00} was received and the shipment is being prepared."), "email", "sms", "inapp"); return Task.CompletedTask; }
}

public class OrderCancelledHandler(NotificationService n) : IMessageHandler<OrderCancelled>
{
    public Task HandleAsync(OrderCancelled m, CancellationToken ct)
    { n.Dispatch(new(m.UserId, m.UserEmail, "OrderCancelled", $"Order {m.OrderNumber} was cancelled", $"Reason: {m.Reason}. Any payment is refunded automatically."), "email", "inapp"); return Task.CompletedTask; }
}

public class ReturnRequestedHandler(NotificationService n) : IMessageHandler<ReturnRequested>
{
    public Task HandleAsync(ReturnRequested m, CancellationToken ct)
    { n.Dispatch(new(m.UserId, m.UserEmail, "ReturnRequested", $"Return requested for {m.OrderNumber}", "We will review your request shortly."), "email", "inapp"); return Task.CompletedTask; }
}

public class ReturnDecidedHandler(NotificationService n) : IMessageHandler<ReturnDecided>
{
    public Task HandleAsync(ReturnDecided m, CancellationToken ct)
    { n.Dispatch(new(m.UserId, m.UserEmail, "ReturnDecided", $"Your return for {m.OrderNumber} was {(m.Approved ? "approved" : "rejected")}", m.Note ?? ""), "email", "inapp"); return Task.CompletedTask; }
}

public class ReturnCompletedHandler(NotificationService n) : IMessageHandler<ReturnCompleted>
{
    public Task HandleAsync(ReturnCompleted m, CancellationToken ct)
    { n.Dispatch(new(m.UserId, m.UserEmail, "RefundIssued", $"Refund of {m.RefundAmount:0.00} issued for {m.OrderNumber}", "The amount will reach your original payment method shortly."), "email", "sms", "inapp"); return Task.CompletedTask; }
}

public class ShipmentStatusChangedHandler(NotificationService n) : IMessageHandler<ShipmentStatusChanged>
{
    public async Task HandleAsync(ShipmentStatusChanged m, CancellationToken ct)
    {
        if (m.Status == "Created") return;
        var (_, email) = await n.ResolveAsync(m.UserId, ct);
        n.Dispatch(new(m.UserId, email, "ShipmentStatus", $"Shipment {m.TrackingNumber}: {m.Status}", $"Your package is now {m.Status}."), "inapp", m.Status is "Shipped" or "Delivered" ? "email" : "inapp");
    }
}

/// <summary>Kafka audit-events -> append-only audit log (low stock alerts, staff decisions ...).</summary>
public class AuditHandler(NotificationDb db) : IMessageHandler<AuditEvent>
{
    public Task HandleAsync(AuditEvent m, CancellationToken ct)
    { db.AuditLog.Add(new AuditLogEntry { Service = m.Service, Action = m.Action, EntityId = m.EntityId, UserId = m.UserId, Details = m.Details }); return Task.CompletedTask; }
}
