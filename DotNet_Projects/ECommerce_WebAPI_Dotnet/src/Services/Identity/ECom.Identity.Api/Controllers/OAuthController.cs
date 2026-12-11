using System.Security.Claims;
using ECom.Identity.Api.Data;
using ECom.Identity.Api.Services;
using Microsoft.AspNetCore;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using OpenIddict.Abstractions;
using OpenIddict.Server.AspNetCore;
using OpenIddict.Validation.AspNetCore;
using static OpenIddict.Abstractions.OpenIddictConstants;

namespace ECom.Identity.Api.Controllers;

/// <summary>OAuth 2.0 / OpenID Connect endpoints: /connect/token (password, refresh_token, client_credentials, authorization_code+PKCE), /connect/authorize, /connect/userinfo, /connect/logout.</summary>
[ApiExplorerSettings(IgnoreApi = false, GroupName = "v1")]
public class OAuthController(UserManager<AppUser> users, SignInManager<AppUser> signIn, TokenPrincipalFactory factory, IOpenIddictApplicationManager apps) : Controller
{
    [HttpPost("~/connect/token"), Produces("application/json")]
    [Consumes("application/x-www-form-urlencoded")]
    public async Task<IActionResult> Exchange()
    {
        var request = HttpContext.GetOpenIddictServerRequest() ?? throw new InvalidOperationException("Not an OpenID Connect request.");

        if (request.IsPasswordGrantType())
        {
            var user = await users.FindByNameAsync(request.Username!) ?? await users.FindByEmailAsync(request.Username!);
            if (user is null || !user.IsActive) return Fail("invalid_grant", "The username/password couple is invalid.");
            var r = await signIn.CheckPasswordSignInAsync(user, request.Password!, lockoutOnFailure: true);
            if (r.IsLockedOut) return Fail("invalid_grant", "The account is locked out. Try again later.");
            if (!r.Succeeded) return Fail("invalid_grant", "The username/password couple is invalid.");
            return SignIn(await factory.ForUserAsync(user, request.GetScopes()), OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
        }

        if (request.IsRefreshTokenGrantType() || request.IsAuthorizationCodeGrantType())
        {
            var result = await HttpContext.AuthenticateAsync(OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
            var sub = result.Principal!.GetClaim(Claims.Subject);
            var user = await users.FindByIdAsync(sub!);
            if (user is null || !user.IsActive) return Fail("invalid_grant", "The user is no longer allowed to sign in.");
            // rebuild so role changes take effect on refresh
            return SignIn(await factory.ForUserAsync(user, result.Principal.GetScopes()), OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
        }

        if (request.IsClientCredentialsGrantType())
        {
            var app = await apps.FindByClientIdAsync(request.ClientId!) ?? throw new InvalidOperationException("Client not found.");
            return SignIn(factory.ForClient((await apps.GetClientIdAsync(app))!, request.GetScopes()), OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
        }
        throw new InvalidOperationException("The specified grant type is not supported.");
    }

    [HttpGet("~/connect/authorize"), HttpPost("~/connect/authorize")]
    public async Task<IActionResult> Authorize()
    {
        var request = HttpContext.GetOpenIddictServerRequest() ?? throw new InvalidOperationException("Not an OpenID Connect request.");
        var cookie = await HttpContext.AuthenticateAsync(Microsoft.AspNetCore.Identity.IdentityConstants.ApplicationScheme);
        if (!cookie.Succeeded)
            return Challenge(new AuthenticationProperties { RedirectUri = Request.PathBase + Request.Path + QueryString.Create(Request.HasFormContentType ? Request.Form.ToList() : Request.Query.ToList()) },
                Microsoft.AspNetCore.Identity.IdentityConstants.ApplicationScheme);
        var user = await users.GetUserAsync(cookie.Principal!) ?? throw new InvalidOperationException("User not found.");
        // first-party client: consent is implicit
        return SignIn(await factory.ForUserAsync(user, request.GetScopes()), OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
    }

    [Authorize(AuthenticationSchemes = OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme)]
    [HttpGet("~/connect/userinfo"), HttpPost("~/connect/userinfo"), Produces("application/json")]
    public async Task<IActionResult> Userinfo()
    {
        var user = await users.FindByIdAsync(User.GetClaim(Claims.Subject)!);
        if (user is null) return Challenge(OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme);
        return Ok(new Dictionary<string, object>
        {
            [Claims.Subject] = user.Id.ToString(), [Claims.Name] = user.UserName!, [Claims.Email] = user.Email!,
            ["given_name"] = user.FirstName, ["family_name"] = user.LastName, [Claims.Role] = await users.GetRolesAsync(user)
        });
    }

    [HttpGet("~/connect/logout"), HttpPost("~/connect/logout")]
    public async Task<IActionResult> Logout()
    {
        await signIn.SignOutAsync();
        return SignOut(new AuthenticationProperties { RedirectUri = "/" }, OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
    }

    private IActionResult Fail(string error, string description) => Forbid(
        new AuthenticationProperties(new Dictionary<string, string?> { [OpenIddictServerAspNetCoreConstants.Properties.Error] = error, [OpenIddictServerAspNetCoreConstants.Properties.ErrorDescription] = description }),
        OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
}
