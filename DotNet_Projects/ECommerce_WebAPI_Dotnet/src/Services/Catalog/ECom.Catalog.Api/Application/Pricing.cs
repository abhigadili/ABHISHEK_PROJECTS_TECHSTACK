using ECom.Catalog.Api.Domain;

namespace ECom.Catalog.Api.Application;

public record CouponLine(Guid ProductId, int Quantity, decimal UnitPrice);
public record CouponContext(decimal Subtotal, IReadOnlyList<CouponLine> Lines);

/// <summary>Strategy pattern: one implementation per coupon type. New discount kinds = new class (Open/Closed).</summary>
public interface IDiscountStrategy
{
    string Key { get; }
    decimal Calculate(Coupon coupon, CouponContext ctx);
}

public class PercentageDiscountStrategy : IDiscountStrategy
{
    public string Key => "percentage";
    public decimal Calculate(Coupon c, CouponContext ctx)
    {
        var p = (PercentageCoupon)c;
        var d = Math.Round(ctx.Subtotal * p.Percent / 100m, 2);
        return p.MaxDiscount is { } max ? Math.Min(d, max) : d;
    }
}

public class FixedAmountDiscountStrategy : IDiscountStrategy
{
    public string Key => "fixed";
    public decimal Calculate(Coupon c, CouponContext ctx) => Math.Min(((FixedAmountCoupon)c).Amount, ctx.Subtotal);
}

public class TieredDiscountStrategy : IDiscountStrategy
{
    public string Key => "tiered";
    public decimal Calculate(Coupon c, CouponContext ctx) =>
        ((TieredCoupon)c).Tiers.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(t => t.Split(':')).Select(a => (Min: decimal.Parse(a[0]), Off: decimal.Parse(a[1])))
            .Where(t => ctx.Subtotal >= t.Min).OrderByDescending(t => t.Min).Select(t => t.Off).FirstOrDefault();
}

/// <summary>Buy one get one: for every pair of identical items, one is free.</summary>
public class BogoDiscountStrategy : IDiscountStrategy
{
    public string Key => "bogo";
    public decimal Calculate(Coupon c, CouponContext ctx) => ctx.Lines.Sum(l => l.Quantity / 2 * l.UnitPrice);
}

/// <summary>Factory pattern: resolves the strategy for a coupon from the DI-registered set.</summary>
public class DiscountStrategyFactory(IEnumerable<IDiscountStrategy> strategies)
{
    private readonly Dictionary<string, IDiscountStrategy> _map = strategies.ToDictionary(s => s.Key);
    public IDiscountStrategy For(Coupon c) => _map.TryGetValue(c.StrategyKey, out var s) ? s : throw new NotSupportedException($"No discount strategy '{c.StrategyKey}'");
}

public record CouponValidationResult(bool Valid, string Code, decimal Discount, string? Message, string? Type);
