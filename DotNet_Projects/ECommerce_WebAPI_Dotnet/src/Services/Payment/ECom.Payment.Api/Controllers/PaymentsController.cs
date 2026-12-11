using Asp.Versioning;
using Dapper;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Payment.Api.Application;
using ECom.Payment.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Payment.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/payments")]
public class PaymentsController(PaymentDb db, IAuthorizationService authz, PaymentProviderFactory factory, IDbConnectionFactory conns) : ControllerBase
{
    /// <summary>Supported payment methods. Demo tokens: tok_ok, tok_decline (declined), tok_flaky (fails twice, retried by Polly, then succeeds).</summary>
    [HttpGet("methods"), AllowAnonymous]
    public object Methods() => new { methods = factory.Methods, demoTokens = new[] { "tok_ok", "tok_decline", "tok_flaky" } };

    /// <summary>Resource-based authorization: owner or staff.</summary>
    [HttpGet("order/{orderId:guid}"), Authorize]
    public async Task<IActionResult> ForOrder(Guid orderId, CancellationToken ct)
    {
        var p = await db.Payments.AsNoTracking().Include(x => x.Refunds).FirstOrDefaultAsync(x => x.OrderId == orderId, ct);
        if (p is null) return NotFound();
        return (await authz.AuthorizeAsync(User, p, new OwnerOrStaffRequirement())).Succeeded ? Ok(p) : Forbid();
    }

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<object>> List([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? status = null, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.Payments.AsNoTracking().Where(p => status == null || p.Status.ToString() == status).OrderByDescending(p => p.CreatedAt)
            .Select(p => (object)new { p.Id, p.OrderId, p.UserId, p.Amount, p.Method, status = p.Status.ToString(), p.TransactionRef, p.RefundedAmount, p.CreatedAt }), page, pageSize, ct);

    [HttpGet("stats"), Authorize(Policy = Policies.StaffOrService)]
    public async Task<IActionResult> Stats()
    {
        using var c = await conns.OpenAsync();
        var perStatus = await c.QueryAsync<(string Status, long Count, decimal Amount)>("SELECT Status, COUNT(*) AS Count, COALESCE(SUM(Amount),0) AS Amount FROM Payments WHERE IsDeleted = 0 GROUP BY Status");
        var refunded = await c.ExecuteScalarAsync<decimal>("SELECT COALESCE(SUM(Amount),0) FROM Refunds WHERE IsDeleted = 0");
        return Ok(new { byStatus = perStatus.Select(x => new { x.Status, x.Count, x.Amount }), totalRefunded = refunded });
    }
}
