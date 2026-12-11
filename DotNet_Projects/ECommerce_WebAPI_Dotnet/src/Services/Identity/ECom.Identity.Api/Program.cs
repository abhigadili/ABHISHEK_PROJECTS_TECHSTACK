using System.Security.Cryptography;
using ECom.Common.Persistence;
using ECom.Common.Security;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Identity.Api.Data;
using ECom.Identity.Api.Services;
using ECom.Messaging;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using OpenIddict.Abstractions;
using static OpenIddict.Abstractions.OpenIddictConstants;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Identity", typeof(Program).Assembly);

builder.Services.AddEComDb<IdentityDb>(builder.Configuration, o => o.UseOpenIddict());
builder.Services.AddEComMessaging<IdentityDb>(builder.Configuration, typeof(Program).Assembly);   // publishes UserRegistered via outbox

// ---------- ASP.NET Core Identity (users, roles, password policy, lockout, token providers) ----------
builder.Services.AddIdentityCore<AppUser>(o =>
{
    o.Password.RequiredLength = 6; o.Password.RequireDigit = true; o.Password.RequireLowercase = true;
    o.Password.RequireUppercase = true; o.Password.RequireNonAlphanumeric = true;
    o.Lockout.MaxFailedAccessAttempts = 5; o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    o.User.RequireUniqueEmail = true;
    o.ClaimsIdentity.UserNameClaimType = Claims.Name; o.ClaimsIdentity.UserIdClaimType = Claims.Subject; o.ClaimsIdentity.RoleClaimType = Claims.Role;
}).AddRoles<IdentityRole<Guid>>().AddEntityFrameworkStores<IdentityDb>().AddSignInManager().AddDefaultTokenProviders();

// cookie scheme used ONLY by the authorization-code login page (/account/login)
builder.Services.AddAuthentication().AddCookie(IdentityConstants.ApplicationScheme, o => { o.LoginPath = "/account/login"; o.Cookie.Name = "ecom.identity"; });
var google = builder.Configuration.GetSection("ExternalAuth:Google");
if (google.GetValue<bool>("Enabled") && !string.IsNullOrEmpty(google["ClientId"]))      // OPTIONAL external IdP (disabled by default)
    builder.Services.AddAuthentication().AddGoogle(o => { o.ClientId = google["ClientId"]!; o.ClientSecret = google["ClientSecret"]!; o.SignInScheme = IdentityConstants.ApplicationScheme; });

// ---------- OAuth 2.0 / OpenID Connect provider (OpenIddict) ----------
var keys = SigningKeys.LoadOrCreate(builder.Environment.ContentRootPath);
builder.Services.AddOpenIddict()
    .AddCore(o => o.UseEntityFrameworkCore().UseDbContext<IdentityDb>())
    .AddServer(o =>
    {
        o.SetIssuer(new Uri(builder.Configuration["Auth:Authority"]!));
        o.SetTokenEndpointUris("/connect/token").SetAuthorizationEndpointUris("/connect/authorize")
         .SetUserinfoEndpointUris("/connect/userinfo").SetLogoutEndpointUris("/connect/logout");
        o.AllowPasswordFlow().AllowRefreshTokenFlow().AllowClientCredentialsFlow().AllowAuthorizationCodeFlow().RequireProofKeyForCodeExchange();
        o.RegisterScopes(Scopes.OpenId, Scopes.Profile, Scopes.Email, Scopes.Roles, Scopes.OfflineAccess, "api");
        o.AddSigningKey(keys.Signing).AddEncryptionKey(keys.Encryption);   // RS256, persisted in keys/ so tokens survive restarts
        o.DisableAccessTokenEncryption();                                 // plain signed JWT -> other services validate through JWKS
        o.SetAccessTokenLifetime(TimeSpan.FromMinutes(15)).SetRefreshTokenLifetime(TimeSpan.FromDays(7));
        o.UseAspNetCore().EnableTokenEndpointPassthrough().EnableAuthorizationEndpointPassthrough()
         .EnableUserinfoEndpointPassthrough().EnableLogoutEndpointPassthrough().DisableTransportSecurityRequirement();
    })
    .AddValidation(o => { o.UseLocalServer(); o.UseAspNetCore(); });

// The Identity service validates its own tokens (e.g. /auth/me) with the in-process signing key instead of calling its own JWKS endpoint over HTTP.
builder.Services.PostConfigure<Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerOptions>(Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme, o =>
{
    o.Authority = null; o.MetadataAddress = null!;
    o.Configuration = new Microsoft.IdentityModel.Protocols.OpenIdConnect.OpenIdConnectConfiguration { Issuer = builder.Configuration["Auth:Authority"]!.TrimEnd('/') + "/" };
    o.TokenValidationParameters.ValidIssuer = o.Configuration.Issuer;
    o.TokenValidationParameters.IssuerSigningKey = keys.Signing;
});
builder.Services.AddHttpClient();
builder.Services.AddScoped<TokenPrincipalFactory>();
builder.Services.AddHostedService<IdentitySeeder>();

var app = builder.Build();
await app.MigrateDatabaseAsync<IdentityDb>();
app.UseEComDefaults();
app.MapControllers();
app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();
app.Run();

public partial class Program { }

/// <summary>RSA signing key + symmetric encryption key persisted on disk (dev). Replace by a real certificate/HSM in production.</summary>
public sealed class SigningKeys
{
    public required RsaSecurityKey Signing { get; init; }
    public required SymmetricSecurityKey Encryption { get; init; }
    public static SigningKeys LoadOrCreate(string root)
    {
        var dir = Path.Combine(root, "keys"); Directory.CreateDirectory(dir);
        var rsaFile = Path.Combine(dir, "signing.pem"); var encFile = Path.Combine(dir, "encryption.key");
        var rsa = RSA.Create(2048);
        if (File.Exists(rsaFile)) rsa.ImportFromPem(File.ReadAllText(rsaFile)); else File.WriteAllText(rsaFile, rsa.ExportRSAPrivateKeyPem());
        if (!File.Exists(encFile)) File.WriteAllBytes(encFile, RandomNumberGenerator.GetBytes(32));
        return new SigningKeys { Signing = new RsaSecurityKey(rsa) { KeyId = "ecom-signing-1" }, Encryption = new SymmetricSecurityKey(File.ReadAllBytes(encFile)) };
    }
}
