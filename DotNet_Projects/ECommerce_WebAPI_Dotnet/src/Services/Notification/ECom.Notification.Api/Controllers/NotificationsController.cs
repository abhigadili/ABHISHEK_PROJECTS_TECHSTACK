using Asp.Versioning;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Notification.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Notification.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/notifications"), Authorize]
public class NotificationsController(NotificationDb db, ICurrentUser me) : ControllerBase
{
    [HttpGet("mine")]
    public async Task<PagedList<object>> Mine([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] bool unreadOnly = false, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.Notifications.AsNoTracking().Where(n => n.UserId == me.UserId && (!unreadOnly || !n.IsRead)).OrderByDescending(n => n.CreatedAt)
            .Select(n => (object)new { n.Id, n.Channel, n.Type, n.Subject, n.Body, n.IsRead, n.CreatedAt }), page, pageSize, ct);

    [HttpPost("mine/read-all")]
    public async Task<IActionResult> ReadAll(CancellationToken ct) =>
        Ok(new { updated = await db.Notifications.Where(n => n.UserId == me.UserId && !n.IsRead).ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true), ct) });

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<object>> All([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? type = null, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.Notifications.AsNoTracking().Where(n => type == null || n.Type == type).OrderByDescending(n => n.CreatedAt)
            .Select(n => (object)new { n.Id, n.UserId, n.Recipient, n.Channel, n.Type, n.Subject, n.Status, n.CreatedAt }), page, pageSize, ct);

    [HttpGet("audit"), Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<object>> Audit([FromQuery] int page = 1, [FromQuery] int pageSize = 50, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.AuditLog.AsNoTracking().OrderByDescending(a => a.CreatedAt).Select(a => (object)new { a.Service, a.Action, a.EntityId, a.UserId, a.Details, a.CreatedAt }), page, pageSize, ct);
}
