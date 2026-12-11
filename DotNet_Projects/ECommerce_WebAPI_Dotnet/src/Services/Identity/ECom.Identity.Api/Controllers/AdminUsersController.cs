using Asp.Versioning;
using Dapper;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Identity.Api.Data;
using ECom.Messaging;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Identity.Api.Controllers;

public record CreateStaffRequest(string UserName, string Email, string Password, string FirstName, string LastName, string[] Roles);
public record SetRolesRequest(string[] Roles);

/// <summary>Admin-only user management (role assignment, lock/unlock, stats).</summary>
[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/admin/users"), Authorize(Policy = Policies.AdminOnly)]
public class AdminUsersController(UserManager<AppUser> users, RoleManager<IdentityRole<Guid>> roles, IdentityDb db, IDbConnectionFactory conns) : ControllerBase
{
    private static readonly string[] Allowed = { "Admin", "Manager", "Customer" };

    [HttpGet]
    public async Task<PagedList<object>> List([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? q = null, CancellationToken ct = default)
    {
        var query = users.Users.AsNoTracking().Where(u => q == null || u.UserName!.Contains(q) || u.Email!.Contains(q)).OrderBy(u => u.UserName)
            .Select(u => (object)new { u.Id, u.UserName, u.Email, u.FirstName, u.LastName, u.IsActive, u.CreatedAt,
                Roles = db.UserRoles.Where(ur => ur.UserId == u.Id).Join(db.Roles, ur => ur.RoleId, r => r.Id, (ur, r) => r.Name).OrderBy(n => n).ToList() });   // assigned roles are part of the list
        return await PagedList<object>.CreateAsync(query, page, pageSize, ct);
    }

    [HttpPost]
    public async Task<IActionResult> CreateStaff(CreateStaffRequest r)
    {
        if (r.Roles.Any(x => !Allowed.Contains(x))) return BadRequest("Unknown role");
        var u = new AppUser { UserName = r.UserName, Email = r.Email, FirstName = r.FirstName, LastName = r.LastName, EmailConfirmed = true };
        var res = await users.CreateAsync(u, r.Password);
        if (!res.Succeeded) return BadRequest(res.Errors.Select(e => e.Description));
        await users.AddToRolesAsync(u, r.Roles);
        db.Enqueue(new UserRegistered(u.Id, u.UserName!, u.Email!, r.FirstName, r.LastName, r.Roles), MessageRoute.Kafka(Topics.UserEvents, u.Id.ToString()));
        await db.SaveChangesAsync();
        return Created($"/api/v1/admin/users/{u.Id}", new { u.Id, u.UserName, r.Roles });
    }

    [HttpPut("{id:guid}/roles")]
    public async Task<IActionResult> SetRoles(Guid id, SetRolesRequest r)
    {
        var u = await users.FindByIdAsync(id.ToString()); if (u is null) return NotFound();
        var wanted = r.Roles.Distinct().ToArray();
        if (wanted.Length == 0) return BadRequest("At least one role is required");
        if (wanted.Any(x => !Allowed.Contains(x))) return BadRequest("Unknown role");
        if (id.ToString() == User.FindFirst("sub")?.Value && !wanted.Contains("Admin")) return BadRequest("You cannot remove your own Admin role");
        r = new SetRolesRequest(wanted);
        var current = await users.GetRolesAsync(u);
        await users.RemoveFromRolesAsync(u, current.Except(r.Roles));
        await users.AddToRolesAsync(u, r.Roles.Except(current));
        return Ok(new { u.Id, roles = await users.GetRolesAsync(u) });
    }

    [HttpPost("{id:guid}/lock")]
    public async Task<IActionResult> Lock(Guid id, [FromQuery] bool locked = true)
    {
        var u = await users.FindByIdAsync(id.ToString()); if (u is null) return NotFound();
        u.IsActive = !locked; await users.UpdateAsync(u);
        await users.SetLockoutEndDateAsync(u, locked ? DateTimeOffset.UtcNow.AddYears(100) : null);
        return NoContent();
    }

    /// <summary>Dapper read-model: users per role + registrations in the last 7 days (used by the Admin Dashboard).</summary>
    [HttpGet("stats")]
    public async Task<IActionResult> Stats()
    {
        using var c = await conns.OpenAsync();
        var perRole = await c.QueryAsync<(string Role, int Count)>(
            "SELECT r.Name AS Role, COUNT(ur.UserId) AS Count FROM AspNetRoles r LEFT JOIN AspNetUserRoles ur ON ur.RoleId = r.Id GROUP BY r.Name");
        var total = await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM AspNetUsers");
        var last7 = await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM AspNetUsers WHERE CreatedAt >= UTC_TIMESTAMP() - INTERVAL 7 DAY");
        return Ok(new { totalUsers = total, newUsersLast7Days = last7, usersPerRole = perRole.ToDictionary(x => x.Role, x => x.Count) });
    }
}
