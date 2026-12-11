using ECom.Catalog.Api.Application;
using ECom.Catalog.Api.Domain;
using ECom.Notification.Api.Application;
using ECom.Payment.Api.Application;
using ECom.Shipping.Api.Application;
using ECom.Shipping.Api.Domain;
using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace ECom.Tests.Unit;

public class DiscountStrategyTests
{
    private static readonly CouponContext Ctx = new(6000m, new[] { new CouponLine(Guid.NewGuid(), 3, 1000m), new CouponLine(Guid.NewGuid(), 1, 3000m) });

    [Fact] public void Percentage_is_capped_by_max_discount() =>
        new PercentageDiscountStrategy().Calculate(new PercentageCoupon { Percent = 50, MaxDiscount = 500 }, Ctx).Should().Be(500);
    [Fact] public void Percentage_without_cap() =>
        new PercentageDiscountStrategy().Calculate(new PercentageCoupon { Percent = 10 }, Ctx).Should().Be(600);
    [Fact] public void Fixed_never_exceeds_the_subtotal() =>
        new FixedAmountDiscountStrategy().Calculate(new FixedAmountCoupon { Amount = 99999 }, Ctx).Should().Be(6000);
    [Theory]
    [InlineData(999, 0)] [InlineData(1000, 50)] [InlineData(5000, 400)] [InlineData(9000, 400)]
    public void Tiered_picks_the_highest_reached_tier(decimal subtotal, decimal expected) =>
        new TieredDiscountStrategy().Calculate(new TieredCoupon { Tiers = "1000:50,5000:400" }, new CouponContext(subtotal, Array.Empty<CouponLine>())).Should().Be(expected);
    [Fact] public void Bogo_gives_one_free_per_pair() =>
        new BogoDiscountStrategy().Calculate(new BogoCoupon(), Ctx).Should().Be(1000);   // 3 items -> 1 free, 1 item -> none

    [Fact]
    public void Factory_resolves_by_coupon_type_and_fails_for_unknown()
    {
        var f = new DiscountStrategyFactory(new IDiscountStrategy[] { new PercentageDiscountStrategy(), new BogoDiscountStrategy() });
        f.For(new BogoCoupon()).Should().BeOfType<BogoDiscountStrategy>();
        var act = () => f.For(new FixedAmountCoupon());
        act.Should().Throw<NotSupportedException>();
    }
}

public class PaymentTests
{
    private static PaymentProviderFactory Factory() => new(new IPaymentProvider[] { new CardProvider(), new UpiProvider(), new WalletProvider(), new CodProvider() });

    [Fact] public void Factory_is_case_insensitive_and_rejects_unknown_methods()
    {
        Factory().For("CARD").Method.Should().Be("card");
        var act = () => Factory().For("bitcoin"); act.Should().Throw<NotSupportedException>();
    }

    [Fact] public async Task Declined_token_is_declined()
    {
        var r = await Factory().For("card").ChargeAsync(new ChargeRequest(Guid.NewGuid(), 100, "INR", "tok_decline"), default);
        r.Success.Should().BeFalse(); r.FailureReason.Should().Contain("declined");
    }

    [Fact] public async Task Normal_token_succeeds_with_reference()
    {
        var r = await Factory().For("upi").ChargeAsync(new ChargeRequest(Guid.NewGuid(), 100, "INR", "tok_ok"), default);
        r.Success.Should().BeTrue(); r.Reference.Should().StartWith("upi_");
    }

    [Fact] public async Task Flaky_gateway_is_retried_by_the_polly_pipeline_and_then_succeeds()
    {
        var r = await new ResilientGateway().ChargeAsync(new CardProvider(), new ChargeRequest(Guid.NewGuid(), 100, "INR", "tok_flaky"), default);
        r.Success.Should().BeTrue();
    }

    [Fact] public async Task Amount_over_the_limit_is_rejected()
    {
        var r = await Factory().For("card").ChargeAsync(new ChargeRequest(Guid.NewGuid(), 600000, "INR", "tok_ok"), default);
        r.Success.Should().BeFalse();
    }
}

public class ShippingTests
{
    private static ShippingMethodFactory Factory() => new(new IShippingMethod[] { new EconomyShipping(), new StandardShipping(), new ExpressShipping() });

    [Theory]
    [InlineData("economy", "IndiaPost", 60, 8)] [InlineData("standard", "BlueDart", 100, 5)] [InlineData("express", "FedEx", 230, 2)]
    public void Each_method_has_its_own_carrier_rate_and_transit_time(string m, string carrier, decimal cost, int days)
    {
        var q = Factory().For(m).Quote(2, "India");
        (q.Carrier, q.Cost, q.Days).Should().Be((carrier, cost, days));
    }

    [Fact] public void Unknown_method_falls_back_to_standard() => Factory().For("teleport").Key.Should().Be("standard");

    [Theory]
    [InlineData(ShipmentStatus.Created, ShipmentStatus.Packed, true)]
    [InlineData(ShipmentStatus.Packed, ShipmentStatus.Shipped, true)]
    [InlineData(ShipmentStatus.Shipped, ShipmentStatus.OutForDelivery, true)]
    [InlineData(ShipmentStatus.OutForDelivery, ShipmentStatus.Delivered, true)]
    [InlineData(ShipmentStatus.Created, ShipmentStatus.Delivered, false)]
    [InlineData(ShipmentStatus.Delivered, ShipmentStatus.Cancelled, false)]
    [InlineData(ShipmentStatus.Shipped, ShipmentStatus.Cancelled, false)]
    [InlineData(ShipmentStatus.Packed, ShipmentStatus.Cancelled, true)]
    public void Shipment_state_transitions(ShipmentStatus from, ShipmentStatus to, bool allowed) => ShipmentRules.CanMove(from, to).Should().Be(allowed);
}

public class NotificationChannelTests
{
    [Fact]
    public void Each_channel_builds_a_record_for_its_own_channel_name()
    {
        var f = new NotificationChannelFactory(new INotificationChannel[] { new EmailChannel(NullLogger<EmailChannel>.Instance), new SmsChannel(NullLogger<SmsChannel>.Instance), new InAppChannel() });
        var m = new OutgoingMessage(Guid.NewGuid(), "a@b.c", "T", "Subject", "Body");
        f.For("email").Send(m).Channel.Should().Be("email");
        f.For("sms").Send(m).Channel.Should().Be("sms");
        f.For("inapp").Send(m).Channel.Should().Be("inapp");
    }
}
