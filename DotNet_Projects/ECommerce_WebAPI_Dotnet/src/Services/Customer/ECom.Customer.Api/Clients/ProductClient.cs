using ECom.Common.Http;

namespace ECom.Customer.Api.Clients;

public record ProductInfo(Guid ProductId, string Sku, string Name, decimal Price, bool IsActive, decimal WeightKg);
public interface IProductClient { Task<ProductInfo?> GetAsync(Guid id, CancellationToken ct); }

/// <summary>Typed HttpClient to the Catalog service (resilience pipeline: timeout + retry + circuit breaker, configured in Program).</summary>
public class ProductClient(HttpClient http) : IProductClient
{
    public async Task<ProductInfo?> GetAsync(Guid id, CancellationToken ct)
    {
        using var resp = await http.PostAsJsonAsync("/api/v1/products/price-check", new { productIds = new[] { id } }, ct);
        resp.EnsureSuccessStatusCode();
        return (await resp.Content.ReadFromJsonAsync<List<ProductInfo>>(cancellationToken: ct))?.FirstOrDefault();
    }
}
