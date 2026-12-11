using System.ComponentModel.DataAnnotations;
using Asp.Versioning;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Shipping.Api.Application;
using ECom.Shipping.Api.Data;
using ECom.Shipping.Api.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Shipping.Api.Controllers;

public record UpdateStatusRequest([Required] string Status, string? Note);

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/shipments")]
public class ShipmentsController(ShippingDb db, IAuthorizationService authz, ShippingMethodFactory methods) : ControllerBase
{
    /// <summary>Shipping rate quote for every method.</summary>
    [HttpGet("rates"), AllowAnonymous]
    public IEnumerable<ShippingQuote> Rates([FromQuery] int quantity = 1, [FromQuery] string country = "India") => methods.Keys.Select(k => methods.For(k).Quote(Math.Max(1, quantity), country)).OrderBy(q => q.Cost);

    /// <summary>Public tracking by tracking number.</summary>
    [HttpGet("track/{trackingNumber}"), AllowAnonymous]
    public async Task<IActionResult> Track(string trackingNumber, CancellationToken ct)
    {
        var s = await db.Shipments.AsNoTracking().Include(x => x.Events).FirstOrDefaultAsync(x => x.TrackingNumber == trackingNumber, ct);
        return s is null ? NotFound() : Ok(new { s.TrackingNumber, s.Carrier, status = s.Status.ToString(), s.EstimatedDelivery, s.ShippedAt, s.DeliveredAt, events = s.Events.OrderBy(e => e.CreatedAt).Select(e => new { status = e.Status.ToString(), e.Note, at = e.CreatedAt }) });
    }

    [HttpGet("order/{orderId:guid}"), Authorize]
    public async Task<IActionResult> ForOrder(Guid orderId, CancellationToken ct)
    {
        var s = await db.Shipments.AsNoTracking().Include(x => x.Events).FirstOrDefaultAsync(x => x.OrderId == orderId, ct);
        if (s is null) return NotFound();
        return (await authz.AuthorizeAsync(User, s, new OwnerOrStaffRequirement())).Succeeded ? Ok(s) : Forbid();
    }

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<object>> List([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? status = null, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.Shipments.AsNoTracking().Where(s => status == null || s.Status.ToString() == status).OrderByDescending(s => s.CreatedAt)
            .Select(s => (object)new { s.Id, s.OrderId, s.TrackingNumber, s.Carrier, status = s.Status.ToString(), s.EstimatedDelivery, s.Cost }), page, pageSize, ct);

    /// <summary>Move a shipment along (Packed -> Shipped -> OutForDelivery -> Delivered). Publishes ShipmentStatusChanged (Kafka) via the outbox.</summary>
    [HttpPost("{id:guid}/status"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> UpdateStatus(Guid id, UpdateStatusRequest r, CancellationToken ct)
    {
        if (!Enum.TryParse<ShipmentStatus>(r.Status, true, out var to)) throw new BusinessRuleException("Unknown status. Use Packed, Shipped, OutForDelivery, Delivered or Cancelled.");
        var s = await db.Shipments.Include(x => x.Events).FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException("Shipment");
        if (!ShipmentRules.CanMove(s.Status, to)) throw new BusinessRuleException($"Cannot move a shipment from {s.Status} to {to}.");
        s.Status = to;
        if (to == ShipmentStatus.Shipped) s.ShippedAt = DateTime.UtcNow;
        if (to == ShipmentStatus.Delivered) s.DeliveredAt = DateTime.UtcNow;
        db.ShipmentEvents.Add(new ShipmentEvent { ShipmentId = s.Id, Status = to, Note = r.Note });
        db.Enqueue(new ShipmentStatusChanged(s.Id, s.OrderId, s.UserId, s.TrackingNumber, to.ToString()), MessageRoute.Kafka(Topics.ShippingEvents, s.OrderId.ToString()));
        await db.SaveChangesAsync(ct);
        return Ok(new { s.Id, status = s.Status.ToString() });
    }
}
