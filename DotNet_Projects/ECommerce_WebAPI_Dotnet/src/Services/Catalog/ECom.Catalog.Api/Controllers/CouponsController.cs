using Asp.Versioning;
using ECom.Catalog.Api.Application;
using ECom.Catalog.Api.Data;
using ECom.Common.Results;
using ECom.Common.Security;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Catalog.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/coupons")]
public class CouponsController(IMediator m, CatalogDb db) : ControllerBase
{
    /// <summary>Active, currently valid coupons (public marketing list).</summary>
    [HttpGet("available"), AllowAnonymous]
    public async Task<IEnumerable<object>> Available(CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        return await db.Coupons.AsNoTracking().Where(c => c.IsActive && c.ValidFrom <= now && c.ValidTo >= now).Select(c => (object)new { c.Code, c.Description, c.MinOrderAmount }).ToListAsync(ct);
    }

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<List<CouponDto>> List(CancellationToken ct) => (await db.Coupons.AsNoTracking().OrderBy(c => c.Code).ToListAsync(ct)).Select(CouponHandlers.ToDto).ToList();

    [HttpPost, Authorize(Policy = Policies.Staff)]
    public async Task<CouponDto> Create(CreateCouponRequest r, CancellationToken ct) => await m.Send(new CreateCouponCommand(r), ct);

    [HttpPost("{id:guid}/active"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> SetActive(Guid id, [FromQuery] bool active = true, CancellationToken ct = default) => await m.Send(new SetCouponActiveCommand(id, active), ct) ? NoContent() : NotFound();

    /// <summary>Validate a coupon against a cart (any authenticated caller incl. other services). Strategy pattern picks the discount rule.</summary>
    [HttpPost("validate"), Authorize]
    public async Task<CouponValidationResult> Validate(ValidateCouponRequest r, CancellationToken ct)
        => await m.Send(new ValidateCouponQuery(r.Code, r.Subtotal, (r.Lines ?? new()).Select(l => new CouponLine(l.ProductId, l.Quantity, l.UnitPrice)).ToList()), ct);

    /// <summary>Housekeeping: hard-delete expired coupons with a single SQL DELETE (ExecuteDelete).</summary>
    [HttpDelete("expired"), Authorize(Policy = Policies.AdminOnly)]
    public async Task<IActionResult> PurgeExpired(CancellationToken ct) => Ok(new { deleted = await db.Coupons.IgnoreQueryFilters().Where(c => c.ValidTo < DateTime.UtcNow.AddYears(-1)).ExecuteDeleteAsync(ct) });
}
