using ECom.Contracts;
using ECom.Identity.Api.Data;
using ECom.Messaging;
using Microsoft.AspNetCore.Identity;
using OpenIddict.Abstractions;
using static OpenIddict.Abstractions.OpenIddictConstants;

namespace ECom.Identity.Api.Services;

/// <summary>Idempotent seed: roles, demo users (admin 'abhig'), OAuth clients. Dev-only credentials, documented in the README.</summary>
public class IdentitySeeder(IServiceProvider sp, IConfiguration cfg, ILogger<IdentitySeeder> log) : IHostedService
{
    public static readonly (string User, string Email, string Pwd, string First, string Last, string[] Roles)[] Users =
    {
        ("abhig", "abhig@ecom.local", "Pass@123", "Abhi", "G", new[] { "Admin" }),
        ("admin", "admin@ecom.local", "Admin@123", "System", "Admin", new[] { "Admin" }),
        ("manager1", "manager1@ecom.local", "Manager@123", "Mona", "Manager", new[] { "Manager" }),
        ("alice", "alice@ecom.local", "Alice@123", "Alice", "Customer", new[] { "Customer" }),
        ("bob", "bob@ecom.local", "Bob@12345", "Bob", "Customer", new[] { "Customer" }),
    };

    public async Task StartAsync(CancellationToken ct)
    {
        using var scope = sp.CreateScope();
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var db = scope.ServiceProvider.GetRequiredService<IdentityDb>();
        foreach (var r in new[] { "Admin", "Manager", "Customer" })
            if (!await roles.RoleExistsAsync(r)) await roles.CreateAsync(new IdentityRole<Guid>(r));

        foreach (var (name, email, pwd, first, last, rs) in Users)
        {
            if (await users.FindByNameAsync(name) is not null) continue;
            var u = new AppUser { UserName = name, Email = email, FirstName = first, LastName = last, EmailConfirmed = true };
            var res = await users.CreateAsync(u, pwd);
            if (!res.Succeeded) { log.LogError("Seeding {User} failed: {Err}", name, string.Join(";", res.Errors.Select(e => e.Description))); continue; }
            await users.AddToRolesAsync(u, rs);
            db.Enqueue(new UserRegistered(u.Id, name, email, first, last, rs), MessageRoute.Kafka(Topics.UserEvents, u.Id.ToString()));
            await db.SaveChangesAsync(ct);
            log.LogInformation("Seeded user {User} ({Roles})", name, string.Join(",", rs));
        }

        var apps = scope.ServiceProvider.GetRequiredService<IOpenIddictApplicationManager>();
        if (await apps.FindByClientIdAsync("ecom-web", ct) is null)
            await apps.CreateAsync(new OpenIddictApplicationDescriptor
            {
                ClientId = "ecom-web", ClientType = ClientTypes.Public, DisplayName = "ECom web / Swagger / SPA",
                RedirectUris = { new Uri("http://localhost:26080/swagger/oauth2-redirect.html"), new Uri("http://localhost:4200/callback"), new Uri("http://localhost:5173/callback") },
                PostLogoutRedirectUris = { new Uri("http://localhost:4200/") },
                Permissions =
                {
                    Permissions.Endpoints.Token, Permissions.Endpoints.Authorization, Permissions.Endpoints.Logout,
                    Permissions.GrantTypes.Password, Permissions.GrantTypes.RefreshToken, Permissions.GrantTypes.AuthorizationCode,
                    Permissions.ResponseTypes.Code, Permissions.Scopes.Email, Permissions.Scopes.Profile, Permissions.Scopes.Roles,
                    Permissions.Prefixes.Scope + "api", Permissions.Prefixes.Scope + Scopes.OfflineAccess, Permissions.Prefixes.Scope + Scopes.OpenId
                },
                Requirements = { Requirements.Features.ProofKeyForCodeExchange }
            }, ct);
        // ProofKey requirement only applies to the code flow; password flow works for this public client too.

        foreach (var c in cfg.GetSection("Seed:ServiceClients").GetChildren())
        {
            var id = c["Id"]!;
            if (await apps.FindByClientIdAsync(id, ct) is not null) continue;
            await apps.CreateAsync(new OpenIddictApplicationDescriptor
            {
                ClientId = id, ClientSecret = c["Secret"], ClientType = ClientTypes.Confidential, DisplayName = id,
                Permissions = { Permissions.Endpoints.Token, Permissions.GrantTypes.ClientCredentials, Permissions.Prefixes.Scope + "api" }
            }, ct);
            log.LogInformation("Seeded OAuth client {Client}", id);
        }
    }
    public Task StopAsync(CancellationToken ct) => Task.CompletedTask;
}
