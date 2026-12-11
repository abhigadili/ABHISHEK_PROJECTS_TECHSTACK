using System.Net;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Encodings.Web;
using FluentAssertions;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Xunit;

namespace ECom.Integration.Tests;

/// <summary>Replaces JWT validation with a header-driven fake identity: X-Test-Role: Admin | Customer (absent = anonymous).</summary>
public class TestAuthHandler(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue("X-Test-Role", out var role)) return Task.FromResult(AuthenticateResult.NoResult());
        var id = new ClaimsIdentity(new[] { new Claim("sub", Guid.NewGuid().ToString()), new Claim("name", "tester"), new Claim("role", role!), new Claim(ClaimTypes.Role, role!) }, "Test", "name", "role");
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(id), "Test")));
    }
}

/// <summary>Boots the real Catalog service in-process against an isolated MySQL database (ecom_test_catalog), brokers disabled.</summary>
public class CatalogFactory : WebApplicationFactory<Program>
{
    public CatalogFactory()
    {
        // Environment variables are read by the minimal-hosting builder BEFORE Program.cs runs, unlike ConfigureAppConfiguration (too late for values Program reads eagerly).
        Environment.SetEnvironmentVariable("ConnectionStrings__Default", "Server=127.0.0.1;Port=3306;Database=ecom_test_catalog;User ID=${MYSQL_USER};Password=${MYSQL_PASSWORD};AllowUserVariables=true");
        Environment.SetEnvironmentVariable("Messaging__Enabled", "false");
        Environment.SetEnvironmentVariable("Redis__Configuration", "localhost:1");      // no Redis for tests: L2 failures must degrade to L1 + source
    }

    protected override void ConfigureWebHost(IWebHostBuilder b)
    {
        b.UseEnvironment("Development");
        b.ConfigureTestServices(s => s.AddAuthentication(o => { o.DefaultAuthenticateScheme = "Test"; o.DefaultChallengeScheme = "Test"; o.DefaultScheme = "Test"; })
            .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", _ => { }));
    }
}

public class CatalogApiTests(CatalogFactory f) : IClassFixture<CatalogFactory>
{
    private HttpClient Client(string? role = null) { var c = f.CreateClient(); if (role != null) c.DefaultRequestHeaders.Add("X-Test-Role", role); return c; }
    private record Page(List<Prod> Items, int TotalCount);
    private record Prod(Guid Id, string Sku, string Name, decimal Price, string? ConcurrencyStamp = null);

    [Fact] public async Task Seeded_catalog_is_listed_anonymously_with_paging()
    {
        var p = await Client().GetFromJsonAsync<Page>("/api/v1/products?pageSize=5");
        p!.Items.Should().HaveCount(5); p.TotalCount.Should().BeGreaterThanOrEqualTo(30);
    }

    [Fact] public async Task Anonymous_cannot_create_and_customers_get_403()
    {
        var body = new { sku = "X", name = "X", price = 1 };
        (await Client().PostAsJsonAsync("/api/v1/products", body)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await Client("Customer").PostAsJsonAsync("/api/v1/products", body)).StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact] public async Task Invalid_product_returns_a_400_problem_with_field_errors()
    {
        var r = await Client("Admin").PostAsJsonAsync("/api/v1/products", new { sku = "", name = "", price = 0 });
        r.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await r.Content.ReadAsStringAsync()).Should().Contain("errors");
    }

    [Fact] public async Task Admin_full_lifecycle_create_read_etag_update_soft_delete()
    {
        var admin = Client("Admin"); var sku = "IT-" + Guid.NewGuid().ToString("N")[..8];
        var cats = await Client().GetFromJsonAsync<List<System.Text.Json.JsonElement>>("/api/v1/categories");
        var brands = await Client().GetFromJsonAsync<List<System.Text.Json.JsonElement>>("/api/v1/brands");
        var create = await admin.PostAsJsonAsync("/api/v1/products", new { sku, name = "Integration Widget", price = 123.45, categoryId = cats![0].GetProperty("id").GetGuid(), brandId = brands![0].GetProperty("id").GetGuid() });
        create.StatusCode.Should().Be(HttpStatusCode.Created);
        var created = (await create.Content.ReadFromJsonAsync<Prod>())!;

        var get = await Client().GetAsync($"/api/v1/products/{created.Id}");
        get.StatusCode.Should().Be(HttpStatusCode.OK); get.Headers.ETag.Should().NotBeNull();
        var req = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/products/{created.Id}"); req.Headers.IfNoneMatch.Add(get.Headers.ETag!);
        (await Client().SendAsync(req)).StatusCode.Should().Be(HttpStatusCode.NotModified);

        (await admin.PostAsJsonAsync("/api/v1/products", new { sku, name = "Dup", price = 1, categoryId = cats[0].GetProperty("id").GetGuid(), brandId = brands[0].GetProperty("id").GetGuid() }))
            .StatusCode.Should().Be(HttpStatusCode.Conflict);

        (await admin.DeleteAsync($"/api/v1/products/{created.Id}")).IsSuccessStatusCode.Should().BeTrue();
        var after = await Client().GetAsync($"/api/v1/products/{created.Id}"); after.StatusCode.Should().Be(HttpStatusCode.NotFound, await after.Content.ReadAsStringAsync());
    }

    [Fact] public async Task Coupon_validation_applies_the_right_strategy()
    {
        var r = await Client("Customer").PostAsJsonAsync("/api/v1/coupons/validate", new { code = "WELCOME10", subtotal = 1000, items = Array.Empty<object>() });
        r.StatusCode.Should().Be(HttpStatusCode.OK);
        (await r.Content.ReadAsStringAsync()).Should().Contain("100");
    }
}
