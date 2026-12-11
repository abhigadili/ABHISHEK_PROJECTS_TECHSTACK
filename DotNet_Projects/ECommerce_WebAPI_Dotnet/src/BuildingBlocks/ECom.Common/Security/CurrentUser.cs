using System.Security.Claims;
using ECom.Common.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;

namespace ECom.Common.Security;

public static class Roles
{
    public const string Admin = "Admin";
    public const string Manager = "Manager";
    public const string Customer = "Customer";
    public const string Staff = "Admin,Manager";
    public const string Service = "Service";
}

public static class Policies
{
    public const string AdminOnly = "AdminOnly";
    public const string Staff = "Staff";
    public const string CustomerOnly = "CustomerOnly";
    public const string ServiceOnly = "ServiceOnly";
    public const string StaffOrService = "StaffOrService";
}

public interface ICurrentUser
{
    bool IsAuthenticated { get; }
    Guid UserId { get; }
    string? UserName { get; }
    string? Email { get; }
    bool IsInRole(string role);
    bool IsStaff { get; }
    string? BearerToken { get; }
}

public class CurrentUser(IHttpContextAccessor accessor) : ICurrentUser
{
    private ClaimsPrincipal? P => accessor.HttpContext?.User;
    public bool IsAuthenticated => P?.Identity?.IsAuthenticated == true;
    public Guid UserId => Guid.TryParse(P?.FindFirst("sub")?.Value ?? P?.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var g) ? g : Guid.Empty;
    public string? UserName => P?.FindFirst("name")?.Value ?? P?.Identity?.Name;
    public string? Email => P?.FindFirst("email")?.Value;
    public bool IsInRole(string role) => P?.IsInRole(role) == true;
    public bool IsStaff => IsInRole(Roles.Admin) || IsInRole(Roles.Manager);
    public string? BearerToken => accessor.HttpContext?.Request.Headers.Authorization.FirstOrDefault()?.Replace("Bearer ", "", StringComparison.OrdinalIgnoreCase);
}

/// <summary>Resource-based authorization requirement: the caller must own the resource, or be staff.</summary>
public class OwnerOrStaffRequirement : IAuthorizationRequirement { }

public class OwnerOrStaffHandler : AuthorizationHandler<OwnerOrStaffRequirement, IOwnedResource>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext ctx, OwnerOrStaffRequirement req, IOwnedResource res)
    {
        var sub = ctx.User.FindFirst("sub")?.Value;
        if (ctx.User.IsInRole(Roles.Admin) || ctx.User.IsInRole(Roles.Manager) || (Guid.TryParse(sub, out var id) && id == res.OwnerUserId))
            ctx.Succeed(req);
        return Task.CompletedTask;
    }
}
