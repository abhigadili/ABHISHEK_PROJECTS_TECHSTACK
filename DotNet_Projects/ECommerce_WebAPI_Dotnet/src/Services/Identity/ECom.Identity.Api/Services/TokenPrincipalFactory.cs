using System.Collections.Immutable;
using System.Security.Claims;
using ECom.Identity.Api.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using OpenIddict.Abstractions;
using static OpenIddict.Abstractions.OpenIddictConstants;

namespace ECom.Identity.Api.Services;

/// <summary>Builds the ClaimsPrincipal that OpenIddict turns into JWTs (sub, name, email, role, aud=ecom-api).</summary>
public class TokenPrincipalFactory(UserManager<AppUser> users)
{
    public async Task<ClaimsPrincipal> ForUserAsync(AppUser user, IEnumerable<string> scopes)
    {
        var id = new ClaimsIdentity(TokenValidationParameters.DefaultAuthenticationType, Claims.Name, Claims.Role);
        var p = new ClaimsPrincipal(id);
        p.SetClaim(Claims.Subject, user.Id.ToString()).SetClaim(Claims.Name, user.UserName).SetClaim(Claims.Email, user.Email)
         .SetClaim("given_name", user.FirstName).SetClaim("family_name", user.LastName);
        p.SetClaims(Claims.Role, (await users.GetRolesAsync(user)).ToImmutableArray());
        p.SetScopes(scopes); p.SetResources("ecom-api");
        p.SetDestinations(Destinations);
        return p;
    }

    public ClaimsPrincipal ForClient(string clientId, IEnumerable<string> scopes)
    {
        var id = new ClaimsIdentity(TokenValidationParameters.DefaultAuthenticationType, Claims.Name, Claims.Role);
        var p = new ClaimsPrincipal(id);
        p.SetClaim(Claims.Subject, clientId).SetClaim(Claims.Name, clientId).SetClaim(Claims.Role, "Service");
        p.SetScopes(scopes); p.SetResources("ecom-api"); p.SetDestinations(Destinations);
        return p;
    }

    private static IEnumerable<string> Destinations(Claim c) => c.Type switch
    {
        Claims.Name or Claims.Role or Claims.Email or "given_name" or "family_name" => new[] { OpenIddictConstants.Destinations.AccessToken, OpenIddictConstants.Destinations.IdentityToken },
        _ => new[] { OpenIddictConstants.Destinations.AccessToken }
    };
}
