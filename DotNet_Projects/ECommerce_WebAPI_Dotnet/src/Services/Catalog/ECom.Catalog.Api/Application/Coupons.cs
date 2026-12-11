using ECom.Catalog.Api.Data;
using ECom.Catalog.Api.Domain;
using ECom.Common.Cqrs;
using ECom.Common.Results;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECom.Catalog.Api.Application;

public record ValidateCouponQuery(string Code, decimal Subtotal, IReadOnlyList<CouponLine> Lines) : IQuery<CouponValidationResult>;
public record CreateCouponCommand(CreateCouponRequest Body) : ICommand<CouponDto>;
public record SetCouponActiveCommand(Guid Id, bool Active) : ICommand<bool>;

public class CouponHandlers(CatalogDb db, DiscountStrategyFactory strategies) :
    IRequestHandler<ValidateCouponQuery, CouponValidationResult>, IRequestHandler<CreateCouponCommand, CouponDto>, IRequestHandler<SetCouponActiveCommand, bool>
{
    public async Task<CouponValidationResult> Handle(ValidateCouponQuery q, CancellationToken ct)
    {
        var code = q.Code.Trim().ToUpperInvariant();
        var c = await CompiledQueries.CouponByCode(db, code);                      // EF compiled query
        if (c is null) return new(false, code, 0, "Coupon not found", null);
        var now = DateTime.UtcNow;
        if (!c.IsActive || c.IsDeleted) return new(false, code, 0, "Coupon is not active", c.StrategyKey);
        if (now < c.ValidFrom || now > c.ValidTo) return new(false, code, 0, "Coupon is expired or not yet valid", c.StrategyKey);
        if (c.MaxUses is { } max && c.UsedCount >= max) return new(false, code, 0, "Coupon usage limit reached", c.StrategyKey);
        if (q.Subtotal < c.MinOrderAmount) return new(false, code, 0, $"Minimum order amount is {c.MinOrderAmount:0.##}", c.StrategyKey);
        var discount = Math.Min(strategies.For(c).Calculate(c, new CouponContext(q.Subtotal, q.Lines)), q.Subtotal);
        return discount <= 0 ? new(false, code, 0, "Coupon gives no discount for this cart", c.StrategyKey) : new(true, code, discount, null, c.StrategyKey);
    }

    public async Task<CouponDto> Handle(CreateCouponCommand cmd, CancellationToken ct)
    {
        var b = cmd.Body; var code = b.Code.Trim().ToUpperInvariant();
        if (await db.Coupons.IgnoreQueryFilters().AnyAsync(c => c.Code == code, ct)) throw new ConflictException("Coupon code already exists.");
        Coupon c = b.Type.ToLowerInvariant() switch
        {
            "percentage" => new PercentageCoupon { Percent = b.Percent ?? throw new BusinessRuleException("Percent required"), MaxDiscount = b.MaxDiscount },
            "fixed" => new FixedAmountCoupon { Amount = b.Amount ?? throw new BusinessRuleException("Amount required") },
            "tiered" => new TieredCoupon { Tiers = b.Tiers ?? throw new BusinessRuleException("Tiers required, e.g. 1000:50,5000:400") },
            "bogo" => new BogoCoupon(),
            _ => throw new BusinessRuleException("Type must be percentage | fixed | tiered | bogo")
        };
        c.Code = code; c.Description = b.Description; c.MinOrderAmount = b.MinOrderAmount; c.MaxUses = b.MaxUses;
        if (b.ValidFrom is { } f) c.ValidFrom = f; if (b.ValidTo is { } t) c.ValidTo = t;
        db.Coupons.Add(c); await db.SaveChangesAsync(ct);
        return ToDto(c);
    }

    public async Task<bool> Handle(SetCouponActiveCommand c, CancellationToken ct)
    {
        var e = await db.Coupons.FirstOrDefaultAsync(x => x.Id == c.Id, ct); if (e is null) return false;
        e.IsActive = c.Active; await db.SaveChangesAsync(ct); return true;
    }

    public static CouponDto ToDto(Coupon c) => new(c.Id, c.Code, c.StrategyKey, c.Description, c.MinOrderAmount, c.MaxUses, c.UsedCount, c.ValidFrom, c.ValidTo, c.IsActive,
        (c as PercentageCoupon)?.Percent, (c as PercentageCoupon)?.MaxDiscount, (c as FixedAmountCoupon)?.Amount, (c as TieredCoupon)?.Tiers);
}
