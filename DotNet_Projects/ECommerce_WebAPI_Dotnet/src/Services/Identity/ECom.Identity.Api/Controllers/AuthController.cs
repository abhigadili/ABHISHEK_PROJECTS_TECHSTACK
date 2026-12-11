using Microsoft.Extensions.Logging;
using ECom.Common.Logging;
using System.Text.Json;
using Asp.Versioning;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Identity.Api.Data;
using ECom.Messaging;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OpenIddict.Abstractions;
using StackExchange.Redis;

namespace ECom.Identity.Api.Controllers;

public record RegisterRequest(string UserName, string Email, string Password, string FirstName, string LastName);
public record LoginRequest(string UserNameOrEmail, string Password);
public record RefreshRequest(string RefreshToken);
public record ChangePasswordRequest(string CurrentPassword, string NewPassword);
public record ForgotPasswordRequest(string Email);
public record ResetPasswordRequest(string Email, string Token, string NewPassword);
public record ConfirmEmailRequest(string UserId, string Token);

/// <summary>Registration / login / refresh / logout / profile. Login and refresh delegate to the OIDC token endpoint (one token path).</summary>
[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/auth")]
public class AuthController(UserManager<AppUser> users, IdentityDb db, IHttpClientFactory http, ICurrentUser me, IConnectionMultiplexer redis,
    IOpenIddictTokenManager tokens, IConfiguration cfg, ILogger<AuthController> log) : ControllerBase
{
    /// <summary>Register a new CUSTOMER account. Emits UserRegistered (outbox -> Kafka) so Customer Service creates the profile.</summary>
    [HttpPost("register"), AllowAnonymous]
    public async Task<IActionResult> Register(RegisterRequest r)
    {
        var strategy = db.Database.CreateExecutionStrategy();
        IdentityResult? result = null; AppUser? user = null;
        await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await db.Database.BeginTransactionAsync();
            user = new AppUser { UserName = r.UserName, Email = r.Email, FirstName = r.FirstName, LastName = r.LastName };
            result = await users.CreateAsync(user, r.Password);
            if (!result.Succeeded) return;
            await users.AddToRoleAsync(user, Roles.Customer);
            db.Enqueue(new UserRegistered(user.Id, user.UserName!, user.Email!, r.FirstName, r.LastName, new[] { Roles.Customer }), MessageRoute.Kafka(Topics.UserEvents, user.Id.ToString()));
            await db.SaveChangesAsync();
            await tx.CommitAsync();
        });
        if (!result!.Succeeded) return ValidationProblem(new ValidationProblemDetails(result.Errors.GroupBy(e => e.Code).ToDictionary(g => g.Key, g => g.Select(e => e.Description).ToArray())));
        var confirm = await users.GenerateEmailConfirmationTokenAsync(user!);
        log.EventOk("auth", "register", "User {UserName} registered (userId {UserId}); simulated confirmation e-mail issued", user!.UserName, user.Id);
        return Created($"/api/v1/auth/me", new { user.Id, user.UserName, user.Email, roles = new[] { Roles.Customer }, emailConfirmationToken = cfg.GetValue("Auth:ExposeTokensInDev", true) ? confirm : null });
    }

    /// <summary>Login: returns access_token (JWT, RS256), refresh_token and the user's roles.</summary>
    [HttpPost("login"), AllowAnonymous]
    public async Task<IActionResult> Login(LoginRequest r) => await CallTokenEndpoint(new Dictionary<string, string>
    { ["grant_type"] = "password", ["username"] = r.UserNameOrEmail, ["password"] = r.Password, ["scope"] = "openid profile email roles offline_access api" });

    [HttpPost("refresh"), AllowAnonymous]
    public async Task<IActionResult> Refresh(RefreshRequest r) => await CallTokenEndpoint(new Dictionary<string, string>
    { ["grant_type"] = "refresh_token", ["refresh_token"] = r.RefreshToken });

    /// <summary>Logout: revokes the user's refresh tokens (OpenIddict) and blacklists the current access token id in Redis (the gateway checks it).</summary>
    [HttpPost("logout"), Authorize]
    public async Task<IActionResult> Logout()
    {
        var jti = User.FindFirst("jti")?.Value; var exp = User.FindFirst("exp")?.Value;
        if (jti is not null)
        {
            var ttl = exp is not null ? DateTimeOffset.FromUnixTimeSeconds(long.Parse(exp)) - DateTimeOffset.UtcNow : TimeSpan.FromMinutes(15);
            if (ttl > TimeSpan.Zero) await redis.GetDatabase().StringSetAsync("revoked:" + jti, "1", ttl);
        }
        await foreach (var t in tokens.FindBySubjectAsync(me.UserId.ToString())) await tokens.TryRevokeAsync(t);
        log.EventOk("auth", "logout", "User {UserId} logged out; tokens revoked", me.UserId);
        return NoContent();
    }

    [HttpGet("me"), Authorize]
    public async Task<IActionResult> Me()
    {
        var u = await users.FindByIdAsync(me.UserId.ToString());
        if (u is null) return NotFound();
        return Ok(new { u.Id, u.UserName, u.Email, u.FirstName, u.LastName, u.EmailConfirmed, roles = await users.GetRolesAsync(u) });
    }

    [HttpPost("change-password"), Authorize]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest r)
    {
        var u = await users.FindByIdAsync(me.UserId.ToString());
        var res = await users.ChangePasswordAsync(u!, r.CurrentPassword, r.NewPassword);
        return res.Succeeded ? NoContent() : BadRequest(res.Errors.Select(e => e.Description));
    }

    [HttpPost("forgot-password"), AllowAnonymous]
    public async Task<IActionResult> Forgot(ForgotPasswordRequest r)
    {
        var u = await users.FindByEmailAsync(r.Email);
        string? token = null;
        if (u is not null) { token = await users.GeneratePasswordResetTokenAsync(u); log.EventOk("auth", "forgot-password", "Password reset requested for {Email}; simulated e-mail issued", r.Email); }
        return Accepted(new { message = "If the e-mail exists, a reset link was sent.", token = cfg.GetValue("Auth:ExposeTokensInDev", true) ? token : null });
    }

    [HttpPost("reset-password"), AllowAnonymous]
    public async Task<IActionResult> Reset(ResetPasswordRequest r)
    {
        var u = await users.FindByEmailAsync(r.Email);
        if (u is null) return BadRequest("Invalid request");
        var res = await users.ResetPasswordAsync(u, r.Token, r.NewPassword);
        return res.Succeeded ? NoContent() : BadRequest(res.Errors.Select(e => e.Description));
    }

    [HttpPost("confirm-email"), AllowAnonymous]
    public async Task<IActionResult> Confirm(ConfirmEmailRequest r)
    {
        var u = await users.FindByIdAsync(r.UserId);
        if (u is null) return BadRequest("Invalid request");
        var res = await users.ConfirmEmailAsync(u, r.Token);
        return res.Succeeded ? NoContent() : BadRequest(res.Errors.Select(e => e.Description));
    }

    /// <summary>Lists configured external identity providers (Google is a documented, disabled-by-default stub).</summary>
    [HttpGet("external/providers"), AllowAnonymous]
    public IActionResult Providers() => Ok(new[] { new { name = "Google", enabled = cfg.GetValue<bool>("ExternalAuth:Google:Enabled") } });

    private async Task<IActionResult> CallTokenEndpoint(Dictionary<string, string> form)
    {
        form["client_id"] = "ecom-web";
        var client = http.CreateClient();
        var resp = await client.PostAsync($"{Request.Scheme}://{Request.Host}/connect/token", new FormUrlEncodedContent(form));
        var json = await resp.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(json);
        if (!resp.IsSuccessStatusCode)
        {
            var d = doc.RootElement.TryGetProperty("error_description", out var ed) ? ed.GetString() : "Authentication failed";
            log.EventFail("auth", form["grant_type"] == "password" ? "login" : "refresh", "Authentication failed for {Subject}: {Reason}", null, LogLevel.Warning, form.GetValueOrDefault("username") ?? "(refresh)", d);
            return Problem(statusCode: 401, title: "Authentication failed", detail: d);
        }
        var root = doc.RootElement;
        var access = root.GetProperty("access_token").GetString()!;
        var payload = new Microsoft.IdentityModel.JsonWebTokens.JsonWebTokenHandler().ReadJsonWebToken(access);
        log.EventOk("auth", form["grant_type"] == "password" ? "login" : "refresh", "User {UserName} ({UserId}) authenticated via {GrantType}", payload.Claims.FirstOrDefault(c => c.Type == "name")?.Value, payload.Subject, form["grant_type"]);
        return Ok(new
        {
            accessToken = access, refreshToken = root.TryGetProperty("refresh_token", out var rt) ? rt.GetString() : null,
            tokenType = "Bearer", expiresIn = root.GetProperty("expires_in").GetInt32(),
            user = new { id = payload.Subject, userName = payload.Claims.FirstOrDefault(c => c.Type == "name")?.Value, roles = payload.Claims.Where(c => c.Type == "role").Select(c => c.Value) }
        });
    }
}
