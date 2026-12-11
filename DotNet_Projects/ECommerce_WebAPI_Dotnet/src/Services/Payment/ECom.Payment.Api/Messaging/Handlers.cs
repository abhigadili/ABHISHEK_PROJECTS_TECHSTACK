using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Payment.Api.Application;
using ECom.Payment.Api.Data;
using ECom.Payment.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Payment.Api.Messaging;

/// <summary>RabbitMQ payment.process: charge (idempotent per order) and reply to the Order saga.</summary>
public class ProcessPaymentHandler(PaymentDb db, PaymentProviderFactory factory, ResilientGateway gateway, ILogger<ProcessPaymentHandler> log) : IMessageHandler<ProcessPaymentCommand>
{
    public async Task HandleAsync(ProcessPaymentCommand m, CancellationToken ct)
    {
        var route = MessageRoute.Rabbit(Rabbit.RepliesExchange, Rabbit.KeyOrderReply);
        var existing = await db.Payments.FirstOrDefaultAsync(p => p.OrderId == m.OrderId, ct);
        if (existing is not null)       // redelivery: repeat the original answer
        {
            db.Enqueue(existing.Status == PaymentStatus.Succeeded ? new PaymentSucceeded(m.OrderId, existing.Id, existing.TransactionRef!) : new PaymentFailed(m.OrderId, existing.FailureReason ?? "failed"), route);
            return;
        }
        var pay = new PaymentRecord { OrderId = m.OrderId, UserId = m.UserId, Amount = m.Amount, Method = m.Method.ToLowerInvariant(), Status = PaymentStatus.Pending };
        db.Payments.Add(pay);
        ChargeResult result;
        try { result = await gateway.ChargeAsync(factory.For(m.Method), new ChargeRequest(m.OrderId, m.Amount, pay.Currency, m.PaymentToken), ct); }
        catch (NotSupportedException ex) { result = new ChargeResult(false, null, ex.Message); }

        if (result.Success)
        {
            pay.Status = PaymentStatus.Succeeded; pay.TransactionRef = result.Reference;
            db.Enqueue(new PaymentSucceeded(m.OrderId, pay.Id, result.Reference!), route);
        }
        else
        {
            pay.Status = PaymentStatus.Failed; pay.FailureReason = result.FailureReason;
            db.Enqueue(new PaymentFailed(m.OrderId, result.FailureReason ?? "Payment failed"), route);
        }
        if (result.Success) log.EventOk("payment", "charge", "Payment succeeded for order {OrderId}: {Amount} via {Method}, ref {TransactionRef}", m.OrderId, m.Amount, m.Method, result.Reference);
        else log.EventFail("payment", "charge", "Payment failed for order {OrderId}: {Amount} via {Method}: {Reason}", null, LogLevel.Warning, m.OrderId, m.Amount, m.Method, result.FailureReason);
    }
}

/// <summary>RabbitMQ payment.refund: refund (partially) a succeeded payment - used by the order-cancel compensation and by returns.</summary>
public class RefundPaymentHandler(PaymentDb db, PaymentProviderFactory factory) : IMessageHandler<RefundPaymentCommand>
{
    public async Task HandleAsync(RefundPaymentCommand m, CancellationToken ct)
    {
        var route = MessageRoute.Rabbit(Rabbit.RepliesExchange, Rabbit.KeyOrderReply);
        var pay = await db.Payments.Include(p => p.Refunds).FirstOrDefaultAsync(p => p.OrderId == m.OrderId, ct);
        if (pay is null || pay.Status is PaymentStatus.Failed or PaymentStatus.Pending)
        { db.Enqueue(new PaymentRefundFailed(m.OrderId, m.ReturnId, "No successful payment to refund"), route); return; }

        var already = m.ReturnId is not null ? pay.Refunds.FirstOrDefault(r => r.ReturnId == m.ReturnId) : pay.Refunds.FirstOrDefault(r => r.ReturnId == null);
        if (already is not null) { db.Enqueue(new PaymentRefunded(m.OrderId, m.ReturnId, pay.Id, already.Amount), route); return; }   // idempotent

        var amount = Math.Min(m.Amount, pay.Amount - pay.RefundedAmount);
        if (amount <= 0) { db.Enqueue(new PaymentRefundFailed(m.OrderId, m.ReturnId, "Nothing left to refund"), route); return; }
        var reference = await factory.For(pay.Method).RefundAsync(pay.TransactionRef!, amount, ct);
        var refund = new RefundRecord { PaymentId = pay.Id, ReturnId = m.ReturnId, Amount = amount, Reason = m.Reason, Reference = reference };
        db.Refunds.Add(refund);
        pay.RefundedAmount += amount;
        pay.Status = pay.RefundedAmount >= pay.Amount ? PaymentStatus.Refunded : PaymentStatus.PartiallyRefunded;
        db.Enqueue(new PaymentRefunded(m.OrderId, m.ReturnId, pay.Id, amount), route);
    }
}
