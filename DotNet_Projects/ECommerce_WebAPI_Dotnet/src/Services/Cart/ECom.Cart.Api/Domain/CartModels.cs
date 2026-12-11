using System.ComponentModel.DataAnnotations;
using ECom.Common.Domain;

namespace ECom.Cart.Api.Domain;

public class CartItem
{
    public Guid ProductId { get; set; }
    public string Sku { get; set; } = "";
    public string Name { get; set; } = "";
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal LineTotal => UnitPrice * Quantity;
}

/// <summary>The cart document: lives in Redis (hot) and is snapshotted to MySQL (durable fallback).</summary>
public class CartDocument
{
    public Guid UserId { get; set; }
    public List<CartItem> Items { get; set; } = new();
    public string? CouponCode { get; set; }
    public decimal Discount { get; set; }
    public decimal Subtotal => Items.Sum(i => i.LineTotal);
    public decimal Total => Math.Max(0, Subtotal - Discount);
    public int ItemCount => Items.Sum(i => i.Quantity);
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class CartSnapshot : Entity
{
    public Guid UserId { get; set; }
    [MaxLength(64000)] public string Json { get; set; } = "{}";
}
