using ECom.Cart.Api.Domain;
using ECom.Common.Results;

namespace ECom.Cart.Api.Application;

public record ProductPrice(Guid ProductId, string Sku, string Name, decimal Price, bool IsActive, decimal WeightKg);
public record CouponResult(bool Valid, string Code, decimal Discount, string? Message, string? Type);
public record CouponLineArg(Guid ProductId, int Quantity, decimal UnitPrice);

public interface ICatalogClient
{
    Task<ProductPrice?> GetPriceAsync(Guid productId, CancellationToken ct);
    Task<CouponResult> ValidateCouponAsync(string code, decimal subtotal, IEnumerable<CouponLineArg> lines, CancellationToken ct);
}

public class CatalogClient(HttpClient http) : ICatalogClient
{
    public async Task<ProductPrice?> GetPriceAsync(Guid productId, CancellationToken ct)
    {
        using var r = await http.PostAsJsonAsync("/api/v1/products/price-check", new { productIds = new[] { productId } }, ct);
        r.EnsureSuccessStatusCode();
        return (await r.Content.ReadFromJsonAsync<List<ProductPrice>>(cancellationToken: ct))?.FirstOrDefault();
    }
    public async Task<CouponResult> ValidateCouponAsync(string code, decimal subtotal, IEnumerable<CouponLineArg> lines, CancellationToken ct)
    {
        using var r = await http.PostAsJsonAsync("/api/v1/coupons/validate", new { code, subtotal, lines }, ct);
        r.EnsureSuccessStatusCode();
        return (await r.Content.ReadFromJsonAsync<CouponResult>(cancellationToken: ct))!;
    }
}

public class CartItemAddedEventArgs(Guid userId, CartItem item) : EventArgs { public Guid UserId { get; } = userId; public CartItem Item { get; } = item; }

/// <summary>Cart use-cases. Raises a plain C# event on add; totals are computed by a pipeline of delegates (Func).</summary>
public class CartService(ICartStore store, ICatalogClient catalog, ILogger<CartService> log)
{
    public event EventHandler<CartItemAddedEventArgs>? ItemAdded;

    public Task<CartDocument> GetAsync(Guid userId, CancellationToken ct) => store.GetAsync(userId, ct);

    public async Task<CartDocument> AddItemAsync(Guid userId, Guid productId, int qty, CancellationToken ct)
    {
        if (qty <= 0 || qty > 50) throw new BusinessRuleException("Quantity must be between 1 and 50.");
        var p = await catalog.GetPriceAsync(productId, ct);
        if (p is null || !p.IsActive) throw new NotFoundException("Product");
        var cart = await store.GetAsync(userId, ct);
        var line = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        if (line is null) { line = new CartItem { ProductId = productId, Sku = p.Sku, Name = p.Name, UnitPrice = p.Price, Quantity = qty }; cart.Items.Add(line); }
        else { line.Quantity += qty; line.UnitPrice = p.Price; if (line.Quantity > 50) throw new BusinessRuleException("Maximum 50 units per product."); }
        await RecalculateCouponAsync(cart, ct);
        await store.SaveAsync(cart, ct);
        ItemAdded?.Invoke(this, new CartItemAddedEventArgs(userId, line));                     // event
        return cart;
    }

    public async Task<CartDocument> SetQuantityAsync(Guid userId, Guid productId, int qty, CancellationToken ct)
    {
        var cart = await store.GetAsync(userId, ct);
        var line = cart.Items.FirstOrDefault(i => i.ProductId == productId) ?? throw new NotFoundException("Cart item");
        if (qty <= 0) cart.Items.Remove(line); else if (qty > 50) throw new BusinessRuleException("Maximum 50 units per product."); else line.Quantity = qty;
        await RecalculateCouponAsync(cart, ct); await store.SaveAsync(cart, ct); return cart;
    }

    public async Task<CartDocument> RemoveItemAsync(Guid userId, Guid productId, CancellationToken ct)
    {
        var cart = await store.GetAsync(userId, ct);
        if (cart.Items.RemoveAll(i => i.ProductId == productId) == 0) throw new NotFoundException("Cart item");
        await RecalculateCouponAsync(cart, ct); await store.SaveAsync(cart, ct); return cart;
    }

    public async Task<CartDocument> ApplyCouponAsync(Guid userId, string code, CancellationToken ct)
    {
        var cart = await store.GetAsync(userId, ct);
        if (cart.Items.Count == 0) throw new BusinessRuleException("The cart is empty.");
        var r = await catalog.ValidateCouponAsync(code, cart.Subtotal, cart.Items.Select(i => new CouponLineArg(i.ProductId, i.Quantity, i.UnitPrice)), ct);
        if (!r.Valid) throw new BusinessRuleException(r.Message ?? "Coupon is not valid.");
        cart.CouponCode = r.Code; cart.Discount = r.Discount;
        await store.SaveAsync(cart, ct); return cart;
    }

    public async Task<CartDocument> RemoveCouponAsync(Guid userId, CancellationToken ct)
    { var cart = await store.GetAsync(userId, ct); cart.CouponCode = null; cart.Discount = 0; await store.SaveAsync(cart, ct); return cart; }

    public async Task ClearAsync(Guid userId, CancellationToken ct) { await store.ClearAsync(userId, ct); }

    private async Task RecalculateCouponAsync(CartDocument cart, CancellationToken ct)
    {
        if (cart.CouponCode is null) return;
        var r = await catalog.ValidateCouponAsync(cart.CouponCode, cart.Subtotal, cart.Items.Select(i => new CouponLineArg(i.ProductId, i.Quantity, i.UnitPrice)), ct);
        if (r.Valid) cart.Discount = r.Discount; else { log.LogInformation("Coupon {Code} dropped: {Why}", cart.CouponCode, r.Message); cart.CouponCode = null; cart.Discount = 0; }
    }

    /// <summary>Delegates: totals are the sum of pluggable adjustments (Func&lt;CartDocument, decimal&gt;).</summary>
    public static decimal ComputeTotal(CartDocument cart, params Func<CartDocument, decimal>[] adjustments) =>
        Math.Max(0, adjustments.Aggregate(cart.Subtotal, (acc, f) => acc + f(cart)));
}

/// <summary>Subscriber of CartService.ItemAdded (analytics hook).</summary>
public class CartActivityLogger(ILogger<CartActivityLogger> log)
{
    public void OnItemAdded(object? s, CartItemAddedEventArgs e) => log.LogInformation("CART user={User} added {Qty} x {Sku}", e.UserId, e.Item.Quantity, e.Item.Sku);
}
