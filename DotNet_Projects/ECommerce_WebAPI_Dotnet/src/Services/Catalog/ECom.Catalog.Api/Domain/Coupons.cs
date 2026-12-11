using System.ComponentModel.DataAnnotations;
using ECom.Common.Domain;

namespace ECom.Catalog.Api.Domain;

/// <summary>TPH inheritance: one Coupons table, discriminator column CouponType; each subtype is paired with a discount strategy.</summary>
public abstract class Coupon : Entity
{
    [MaxLength(40)] public string Code { get; set; } = "";
    [MaxLength(300)] public string? Description { get; set; }
    public decimal MinOrderAmount { get; set; }
    public int? MaxUses { get; set; }
    public int UsedCount { get; set; }
    public DateTime ValidFrom { get; set; } = DateTime.UtcNow.AddDays(-1);
    public DateTime ValidTo { get; set; } = DateTime.UtcNow.AddYears(1);
    public bool IsActive { get; set; } = true;
    public abstract string StrategyKey { get; }
}
public class PercentageCoupon : Coupon { public decimal Percent { get; set; } public decimal? MaxDiscount { get; set; } public override string StrategyKey => "percentage"; }
public class FixedAmountCoupon : Coupon { public decimal Amount { get; set; } public override string StrategyKey => "fixed"; }
/// <summary>Tiers like "1000:50,5000:400" = spend 1000 get 50 off, spend 5000 get 400 off.</summary>
public class TieredCoupon : Coupon { [MaxLength(300)] public string Tiers { get; set; } = ""; public override string StrategyKey => "tiered"; }
public class BogoCoupon : Coupon { public override string StrategyKey => "bogo"; }
