using System.Net;
using ECom.Identity.Api.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Identity.Api.Controllers;

/// <summary>Minimal login page used by the OAuth2 authorization-code (+PKCE) flow. APIs use /api/v1/auth/login instead.</summary>
[ApiExplorerSettings(IgnoreApi = true)]
public class AccountController(UserManager<AppUser> users, SignInManager<AppUser> signIn) : Controller
{
    [HttpGet("/account/login")]
    public ContentResult Login(string? returnUrl, string? error = null) => Page(returnUrl, error);

    [HttpPost("/account/login")]
    public async Task<IActionResult> LoginPost([FromForm] string username, [FromForm] string password, [FromForm] string? returnUrl)
    {
        var user = await users.FindByNameAsync(username) ?? await users.FindByEmailAsync(username);
        if (user is null || !(await signIn.CheckPasswordSignInAsync(user, password, true)).Succeeded) return Page(returnUrl, "Invalid credentials");
        await HttpContext.SignInAsync(IdentityConstants.ApplicationScheme, await signIn.CreateUserPrincipalAsync(user));
        return Url.IsLocalUrl(returnUrl) ? LocalRedirect(returnUrl!) : Redirect("/");
    }

    private ContentResult Page(string? returnUrl, string? error) => new()
    {
        ContentType = "text/html",
        Content = "<html><head><title>ECom sign in</title><style>body{font-family:sans-serif;max-width:340px;margin:80px auto}input,button{display:block;width:100%;margin:8px 0;padding:8px}</style></head>"
            + "<body><h2>ECom Identity</h2><p style=\"color:#b00\">" + WebUtility.HtmlEncode(error ?? "") + "</p>"
            + "<form method=\"post\" action=\"/account/login\"><input name=\"username\" placeholder=\"username or email\"/><input name=\"password\" type=\"password\" placeholder=\"password\"/>"
            + "<input type=\"hidden\" name=\"returnUrl\" value=\"" + WebUtility.HtmlEncode(returnUrl ?? "") + "\"/><button type=\"submit\">Sign in</button></form></body></html>"
    };
}
