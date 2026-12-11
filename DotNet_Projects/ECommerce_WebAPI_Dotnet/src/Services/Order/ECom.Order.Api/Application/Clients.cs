namespace ECom.Order.Api.Application;

public record CartItemView(Guid ProductId, string Sku, string Name, decimal UnitPrice, int Quantity);
public record CartView(List<CartItemView> Items, string? CouponCode);
public record PriceInfo(Guid ProductId, string Sku, string Name, decimal Price, bool IsActive, decimal WeightKg);
public record CouponCheck(bool Valid, string Code, decimal Discount, string? Message, string? Type);
public record RateQuote(string Method, string Carrier, decimal Cost, int Days);

/// <summary>Cart is called with the CALLER'S token (user context).</summary>
public interface ICartClient { Task<CartView?> GetCartAsync(CancellationToken ct); }
public class CartClient(HttpClient http) : ICartClient
{
    public async Task<CartView?> GetCartAsync(CancellationToken ct)
    {
        using var r = await http.GetAsync("/api/v1/cart", ct); r.EnsureSuccessStatusCode();
        return await r.Content.ReadFromJsonAsync<CartView>(new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web), ct);
    }
}

/// <summary>Catalog is called with the SERVICE token (OAuth2 client credentials: client 'order-service').</summary>
public interface ICatalogClient
{
    Task<List<PriceInfo>> PriceCheckAsync(IEnumerable<Guid> ids, CancellationToken ct);
    Task<CouponCheck> ValidateCouponAsync(string code, decimal subtotal, IEnumerable<object> lines, CancellationToken ct);
}
public class CatalogClient(HttpClient http) : ICatalogClient
{
    public async Task<List<PriceInfo>> PriceCheckAsync(IEnumerable<Guid> ids, CancellationToken ct)
    {
        using var r = await http.PostAsJsonAsync("/api/v1/products/price-check", new { productIds = ids }, ct); r.EnsureSuccessStatusCode();
        return (await r.Content.ReadFromJsonAsync<List<PriceInfo>>(cancellationToken: ct))!;
    }
    public async Task<CouponCheck> ValidateCouponAsync(string code, decimal subtotal, IEnumerable<object> lines, CancellationToken ct)
    {
        using var r = await http.PostAsJsonAsync("/api/v1/coupons/validate", new { code, subtotal, lines }, ct); r.EnsureSuccessStatusCode();
        return (await r.Content.ReadFromJsonAsync<CouponCheck>(cancellationToken: ct))!;
    }
}

public interface IShippingClient { Task<RateQuote?> QuoteAsync(string method, int quantity, CancellationToken ct); }
public class ShippingClient(HttpClient http) : IShippingClient
{
    public async Task<RateQuote?> QuoteAsync(string method, int quantity, CancellationToken ct)
    {
        using var r = await http.GetAsync($"/api/v1/shipments/rates?quantity={quantity}", ct); r.EnsureSuccessStatusCode();
        var all = await r.Content.ReadFromJsonAsync<List<RateQuote>>(cancellationToken: ct);
        return all?.FirstOrDefault(q => q.Method.Equals(method, StringComparison.OrdinalIgnoreCase)) ?? all?.FirstOrDefault(q => q.Method == "standard");
    }
}
