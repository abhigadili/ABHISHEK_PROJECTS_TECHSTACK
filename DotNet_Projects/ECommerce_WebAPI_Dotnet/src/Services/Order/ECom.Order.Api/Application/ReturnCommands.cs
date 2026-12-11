using System.ComponentModel.DataAnnotations;
using ECom.Common.Cqrs;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Order.Api.Data;
using ECom.Order.Api.Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECom.Order.Api.Application;

public record ReturnLineDto(Guid OrderItemId, [Range(1, 1000)] int Quantity);
public record RequestReturnBody([Required] string Reason, [Required, MinLength(1)] List<ReturnLineDto> Items);
public record DecisionBody(string? Note);

public record RequestReturnCommand(Guid OrderId, RequestReturnBody Body) : ICommand<Guid>;
public record DecideReturnCommand(Guid ReturnId, ReturnEvent Event, string? Note) : ICommand<string>;

public class ReturnCommandHandlers(OrderDb db, ICurrentUser user, ReturnOrchestrator orchestrator, IConfiguration cfg) :
    IRequestHandler<RequestReturnCommand, Guid>, IRequestHandler<DecideReturnCommand, string>
{
    public async Task<Guid> Handle(RequestReturnCommand c, CancellationToken ct)
    {
        var o = await db.Orders.Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == c.OrderId, ct) ?? throw new NotFoundException("Order");
        if (o.UserId != user.UserId) throw new ForbiddenException("You can only return your own orders.");
        if (o.Status is not (OrderStatus.Delivered or OrderStatus.PartiallyReturned)) throw new BusinessRuleException("Only delivered orders can be returned.");
        var windowDays = cfg.GetValue("Returns:WindowDays", 30);
        if (o.DeliveredAt is null || DateTime.UtcNow - o.DeliveredAt > TimeSpan.FromDays(windowDays)) throw new BusinessRuleException($"The {windowDays}-day return window has passed.");
        if (await db.Returns.AnyAsync(r => r.OrderId == o.Id && (r.Status == ReturnStatus.Requested || r.Status == ReturnStatus.Approved || r.Status == ReturnStatus.RefundPending || r.Status == ReturnStatus.Restocking), ct))
            throw new ConflictException("A return for this order is already in progress.");

        var ratio = o.Subtotal == 0 ? 1 : (o.Subtotal - o.Discount) / o.Subtotal;     // refund proportional to the discount paid
        var ret = new ReturnRequest { OrderId = o.Id, OrderNumber = o.OrderNumber, UserId = o.UserId, UserEmail = o.UserEmail, Reason = c.Body.Reason };
        foreach (var l in c.Body.Items)
        {
            var item = o.Items.FirstOrDefault(i => i.Id == l.OrderItemId) ?? throw new BusinessRuleException($"Order item {l.OrderItemId} not found in this order.");
            if (l.Quantity > item.Quantity - item.ReturnedQuantity) throw new BusinessRuleException($"Cannot return {l.Quantity} x {item.Sku}: only {item.Quantity - item.ReturnedQuantity} left to return.");
            ret.Items.Add(new ReturnItem { OrderItemId = item.Id, ProductId = item.ProductId, Quantity = l.Quantity });
            ret.RefundAmount += Math.Round(item.UnitPrice * l.Quantity * ratio, 2);
        }
        db.Returns.Add(ret);
        db.Enqueue(new ReturnRequested(ret.Id, o.Id, o.OrderNumber, o.UserId, o.UserEmail, ret.Reason), MessageRoute.Kafka(Topics.OrderEvents, o.Id.ToString()));
        await db.SaveChangesAsync(ct);
        return ret.Id;
    }

    /// <summary>Staff decisions: approve / reject / goods received (which triggers refund -> restock).</summary>
    public async Task<string> Handle(DecideReturnCommand c, CancellationToken ct)
    {
        var r = await db.Returns.FirstOrDefaultAsync(x => x.Id == c.ReturnId, ct) ?? throw new NotFoundException("Return request");
        var before = r.Status;
        await orchestrator.ApplyAsync(c.ReturnId, c.Event, ct, c.Note);
        if (r.Status == before) throw new ConflictException($"Event {c.Event} is not allowed while the return is {before}.");
        if (c.Event is ReturnEvent.Approve or ReturnEvent.Reject)
            db.Enqueue(new ReturnDecided(r.Id, r.OrderId, r.OrderNumber, r.UserId, r.UserEmail, c.Event == ReturnEvent.Approve, c.Note), MessageRoute.Kafka(Topics.OrderEvents, r.OrderId.ToString()));
        db.Enqueue(new AuditEvent("order", $"Return{c.Event}", r.Id.ToString(), user.UserId.ToString(), c.Note), MessageRoute.Kafka(Topics.AuditEvents, r.Id.ToString()));
        await db.SaveChangesAsync(ct);
        return r.Status.ToString();
    }
}
