using ECom.Catalog.Api.Application;
using ECom.Catalog.Api.Data;
using ECom.Contracts;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;

namespace ECom.Catalog.Api.Messaging;

/// <summary>Kafka review-events -> keep the product's rating aggregate up to date (event-driven denormalisation).</summary>
public class ProductRatingChangedHandler(CatalogDb db, CacheInvalidator cache) : IMessageHandler<ProductRatingChanged>
{
    public async Task HandleAsync(ProductRatingChanged m, CancellationToken ct)
    {
        var p = await db.Products.FirstOrDefaultAsync(x => x.Id == m.ProductId, ct);
        if (p is null) return;
        p.AverageRating = Math.Round(m.AverageRating, 2); p.RatingCount = m.RatingCount;
        await db.SaveChangesAsync(ct);                           // commit BEFORE invalidating, otherwise a reader can re-cache the stale value (handler is idempotent)
        await cache.InvalidateAsync(CacheKeys.Product(p.Id));
    }
}

/// <summary>Kafka order-events -> count the coupon redemption only once the order is confirmed.</summary>
public class OrderConfirmedCouponHandler(CatalogDb db) : IMessageHandler<OrderConfirmed>
{
    public async Task HandleAsync(OrderConfirmed m, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(m.CouponCode)) return;
        var code = m.CouponCode.Trim().ToUpperInvariant();
        var c = await db.Coupons.FirstOrDefaultAsync(x => x.Code == code, ct);
        if (c is not null) c.UsedCount++;
    }
}
