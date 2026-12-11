using System.Text.Json;
using System.Text.Json.Nodes;
using ECom.Common.Web;

namespace ECom.Gateway.Api;

/// <summary>API-composition: fans out to several services in parallel (Task.WhenAll), tolerates partial failure, returns one document.</summary>
public class Aggregator(IHttpClientFactory http, ILogger<Aggregator> log)
{
    private async Task<JsonNode?> Get(string svc, string url, CancellationToken ct)
    {
        try
        {
            using var r = await http.CreateClient("ds-" + svc).GetAsync(url, ct);
            if (!r.IsSuccessStatusCode) return new JsonObject { ["error"] = (int)r.StatusCode };
            return JsonNode.Parse(await r.Content.ReadAsStringAsync(ct));
        }
        catch (Exception ex) { log.LogWarning("Aggregation call {Svc}{Url} failed: {Msg}", svc, url, ex.Message); return new JsonObject { ["error"] = ex.GetType().Name, ["unavailable"] = true }; }
    }

    /// <summary>Admin dashboard = orders + catalog + inventory + payments + users + reviews.</summary>
    public async Task<IResult> DashboardAsync(CancellationToken ct)
    {
        var orders = Get("order", "/api/v1/orders/stats", ct); var catalog = Get("catalog", "/api/v1/catalog/stats", ct);
        var low = Get("inventory", "/api/v1/inventory/low-stock", ct); var pay = Get("payment", "/api/v1/payments/stats", ct);
        var users = Get("identity", "/api/v1/admin/users/stats", ct); var reviews = Get("review", "/api/v1/reviews/stats", ct);
        await Task.WhenAll(orders, catalog, low, pay, users, reviews);
        return Results.Json(new { generatedAt = DateTime.UtcNow, sales = orders.Result, catalog = catalog.Result, lowStock = low.Result, payments = pay.Result, users = users.Result, reviews = reviews.Result, correlationId = CorrelationContext.Current });
    }

    /// <summary>Order + payment + shipment in a single call for the order-details page.</summary>
    public async Task<IResult> OrderBundleAsync(Guid id, CancellationToken ct)
    {
        var order = await Get("order", $"/api/v1/orders/{id}", ct);
        if (order is JsonObject o && o.ContainsKey("error") && !o.ContainsKey("unavailable")) return Results.StatusCode((int)o["error"]!.GetValue<int>());
        var pay = Get("payment", $"/api/v1/payments/order/{id}", ct); var ship = Get("shipping", $"/api/v1/shipments/order/{id}", ct);
        await Task.WhenAll(pay, ship);
        return Results.Json(new { order, payment = pay.Result, shipment = ship.Result });
    }
}
