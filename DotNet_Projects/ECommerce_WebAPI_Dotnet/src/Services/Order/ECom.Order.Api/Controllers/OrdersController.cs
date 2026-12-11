using Asp.Versioning;
using Dapper;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Order.Api.Application;
using ECom.Order.Api.Data;
using ECom.Order.Api.Domain;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

namespace ECom.Order.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/orders")]
public class OrdersController(IMediator mediator, OrderDb db, ICurrentUser me, IAuthorizationService authz, IConnectionMultiplexer redis) : ControllerBase
{
    /// <summary>Place an order from the current cart. Returns 202: the saga (inventory -> payment -> shipping) continues asynchronously; poll GET /orders/{id}.
    /// Send an <c>Idempotency-Key</c> header to make retries safe (Redis).</summary>
    [HttpPost, Authorize]
    public async Task<IActionResult> Place(PlaceOrderRequest r, [FromHeader(Name = "Idempotency-Key")] string? key, CancellationToken ct)
    {
        string? redisKey = null;
        if (!string.IsNullOrWhiteSpace(key))
        {
            redisKey = $"idem:order:{me.UserId}:{key}";
            if (!await redis.GetDatabase().StringSetAsync(redisKey, "1", TimeSpan.FromHours(24), When.NotExists))
                return Conflict(new ProblemDetails { Title = "Duplicate request", Detail = "This Idempotency-Key was already used.", Status = 409 });
        }
        try
        {
            var placed = await mediator.Send(new PlaceOrderCommand(r), ct);
            return Accepted($"/api/v1/orders/{placed.OrderId}", placed);
        }
        catch { if (redisKey is not null) await redis.GetDatabase().KeyDeleteAsync(redisKey); throw; }   // failed attempts may be retried
    }

    [HttpGet("mine"), Authorize]
    public async Task<PagedList<OrderListItem>> Mine([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? status = null, CancellationToken ct = default)
        => await mediator.Send(new MyOrdersQuery(me.UserId, page, pageSize, status), ct);

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<OrderListItem>> Search([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? status = null, [FromQuery] string? q = null, [FromQuery] DateTime? from = null, [FromQuery] DateTime? to = null, CancellationToken ct = default)
        => await mediator.Send(new SearchOrdersQuery(page, pageSize, status, q, from, to), ct);

    /// <summary>Order detail incl. items and the saga trail. Resource-based authorization (owner or staff).</summary>
    [HttpGet("{id:guid}"), Authorize]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var o = await db.Orders.AsNoTracking().Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == id, ct);
        if (o is null) return NotFound();
        if (!(await authz.AuthorizeAsync(User, o, new OwnerOrStaffRequirement())).Succeeded) return Forbid();
        var saga = await db.Sagas.AsNoTracking().FirstOrDefaultAsync(s => s.OrderId == id, ct);
        return Ok(new
        {
            o.Id, o.OrderNumber, status = o.Status.ToString(), o.Subtotal, o.Discount, o.ShippingCost, o.Total, o.CouponCode, o.PaymentMethod, o.TransactionRef, o.ShippingMethod, o.TrackingNumber, o.Carrier,
            o.FailureReason, o.ConfirmedAt, o.DeliveredAt, o.CreatedAt, shippingAddress = o.ShippingAddress,
            items = o.Items.Select(i => new { i.Id, i.ProductId, i.Sku, i.Name, i.UnitPrice, i.Quantity, i.ReturnedQuantity, i.LineTotal }),
            saga = saga is null ? null : new { state = saga.State.ToString(), saga.History, saga.LastUpdatedAt }
        });
    }

    /// <summary>Cancel a confirmed, not-yet-shipped order (refund + restock through the return saga).</summary>
    [HttpPost("{id:guid}/cancel"), Authorize]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct) => Accepted(new { returnId = await mediator.Send(new CancelOrderCommand(id), ct), message = "Cancellation accepted; the refund is being processed." });

    [HttpPost("{id:guid}/returns"), Authorize]
    public async Task<IActionResult> RequestReturn(Guid id, RequestReturnBody body, CancellationToken ct)
    { var rid = await mediator.Send(new RequestReturnCommand(id, body), ct); return Created($"/api/v1/returns/{rid}", new { returnId = rid, status = "Requested" }); }

    /// <summary>Dashboard statistics (Dapper multi-query).</summary>
    [HttpGet("stats"), Authorize(Policy = Policies.StaffOrService)]
    public async Task<object> Stats(CancellationToken ct) => await mediator.Send(new OrderStatsQuery(), ct);
}

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/returns"), Authorize]
public class ReturnsController(IMediator mediator, OrderDb db, ICurrentUser me, IAuthorizationService authz) : ControllerBase
{
    [HttpGet("mine")]
    public async Task<IActionResult> Mine(CancellationToken ct) =>
        Ok(await db.Returns.AsNoTracking().Include(r => r.Items).Where(r => r.UserId == me.UserId).OrderByDescending(r => r.CreatedAt).Select(r => new { r.Id, r.OrderId, r.OrderNumber, status = r.Status.ToString(), r.RefundAmount, r.Reason, r.IsCancellation, r.CreatedAt }).ToListAsync(ct));

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<object>> List([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? status = null, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.Returns.AsNoTracking().Where(r => status == null || r.Status.ToString() == status).OrderByDescending(r => r.CreatedAt)
            .Select(r => (object)new { r.Id, r.OrderId, r.OrderNumber, r.UserEmail, status = r.Status.ToString(), r.RefundAmount, r.Reason, r.IsCancellation, r.CreatedAt }), page, pageSize, ct);

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var r = await db.Returns.AsNoTracking().Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == id, ct);
        if (r is null) return NotFound();
        return (await authz.AuthorizeAsync(User, r, new OwnerOrStaffRequirement())).Succeeded ? Ok(new { r.Id, r.OrderId, r.OrderNumber, status = r.Status.ToString(), r.Reason, r.RefundAmount, r.DecisionNote, r.IsCancellation, items = r.Items }) : Forbid();
    }

    [HttpPost("{id:guid}/approve"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> Approve(Guid id, DecisionBody b, CancellationToken ct) => Ok(new { status = await mediator.Send(new DecideReturnCommand(id, Domain.ReturnEvent.Approve, b.Note), ct) });

    [HttpPost("{id:guid}/reject"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> Reject(Guid id, DecisionBody b, CancellationToken ct) => Ok(new { status = await mediator.Send(new DecideReturnCommand(id, Domain.ReturnEvent.Reject, b.Note), ct) });

    /// <summary>Goods received at the warehouse: starts the refund and the restock.</summary>
    [HttpPost("{id:guid}/receive"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> Receive(Guid id, DecisionBody b, CancellationToken ct) => Ok(new { status = await mediator.Send(new DecideReturnCommand(id, Domain.ReturnEvent.MarkReceived, b.Note), ct) });
}

/// <summary>Service-to-service endpoints (client-credentials token, role Service). NOT routed through the gateway.</summary>
[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/internal/orders"), Authorize(Policy = Policies.ServiceOnly)]
public class InternalOrdersController(IDbConnectionFactory conns) : ControllerBase
{
    /// <summary>Has this user received (Delivered) an order containing this product? Used by Review Service for "verified purchase".</summary>
    [HttpGet("verify-purchase")]
    public async Task<IActionResult> VerifyPurchase([FromQuery] Guid userId, [FromQuery] Guid productId)
    {
        using var c = await conns.OpenAsync();
        var n = await c.ExecuteScalarAsync<int>(@"SELECT COUNT(*) FROM Orders o JOIN OrderItems i ON i.OrderId = o.Id
            WHERE o.UserId = @userId AND i.ProductId = @productId AND o.Status IN ('Delivered','PartiallyReturned','Returned')", new { userId, productId });
        return Ok(new { purchased = n > 0 });
    }
}
