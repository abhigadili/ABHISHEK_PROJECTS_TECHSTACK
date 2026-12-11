using ECom.Cart.Api.Application;
using CartCatalogClient = ECom.Cart.Api.Application.ICatalogClient;
using ECom.Cart.Api.Domain;
using ECom.Catalog.Api.Application;
using ECom.Common.Results;
using ECom.Order.Api.Application;
using FluentAssertions;
using FluentValidation.TestHelper;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace ECom.Tests.Unit;

public class CartServiceTests
{
    private sealed class MemStore : ICartStore
    {
        public readonly Dictionary<Guid, CartDocument> Data = new();
        public Task<CartDocument> GetAsync(Guid u, CancellationToken ct) => Task.FromResult(Data.TryGetValue(u, out var c) ? c : new CartDocument { UserId = u });
        public Task SaveAsync(CartDocument c, CancellationToken ct) { Data[c.UserId] = c; return Task.CompletedTask; }
        public Task ClearAsync(Guid u, CancellationToken ct) { Data.Remove(u); return Task.CompletedTask; }
    }

    private static (CartService Svc, MemStore Store, Mock<CartCatalogClient> Catalog, Guid Pid) Create(decimal price = 100m, bool active = true)
    {
        var pid = Guid.NewGuid(); var catalog = new Mock<CartCatalogClient>();
        catalog.Setup(c => c.GetPriceAsync(pid, It.IsAny<CancellationToken>())).ReturnsAsync(new ProductPrice(pid, "SKU", "Thing", price, active, 1));
        var store = new MemStore();
        return (new CartService(store, catalog.Object, NullLogger<CartService>.Instance), store, catalog, pid);
    }

    [Fact] public async Task Adding_the_same_product_twice_merges_quantities()
    {
        var (svc, _, _, pid) = Create(); var u = Guid.NewGuid();
        await svc.AddItemAsync(u, pid, 2, default); var cart = await svc.AddItemAsync(u, pid, 3, default);
        cart.Items.Should().ContainSingle().Which.Quantity.Should().Be(5); cart.Subtotal.Should().Be(500);
    }

    [Fact] public async Task Inactive_or_unknown_product_is_not_found()
    {
        var (svc, _, _, pid) = Create(active: false);
        await svc.Invoking(s => s.AddItemAsync(Guid.NewGuid(), pid, 1, default)).Should().ThrowAsync<NotFoundException>();
    }

    [Theory] [InlineData(0)] [InlineData(51)]
    public async Task Quantity_must_be_between_1_and_50(int qty)
    {
        var (svc, _, _, pid) = Create();
        await svc.Invoking(s => s.AddItemAsync(Guid.NewGuid(), pid, qty, default)).Should().ThrowAsync<BusinessRuleException>();
    }

    [Fact] public async Task ItemAdded_event_is_raised()
    {
        var (svc, _, _, pid) = Create(); CartItemAddedEventArgs? seen = null;
        svc.ItemAdded += (_, e) => seen = e;
        await svc.AddItemAsync(Guid.NewGuid(), pid, 2, default);
        seen.Should().NotBeNull(); seen!.Item.Quantity.Should().Be(2);
    }

    [Fact] public async Task Valid_coupon_sets_discount_and_total()
    {
        var (svc, _, catalog, pid) = Create(); var u = Guid.NewGuid();
        catalog.Setup(c => c.ValidateCouponAsync("SAVE", It.IsAny<decimal>(), It.IsAny<IEnumerable<CouponLineArg>>(), It.IsAny<CancellationToken>())).ReturnsAsync(new CouponResult(true, "SAVE", 20m, null, "fixed"));
        await svc.AddItemAsync(u, pid, 2, default);
        var cart = await svc.ApplyCouponAsync(u, "SAVE", default);
        (cart.Discount, cart.Total).Should().Be((20m, 180m));
    }

    [Fact] public async Task Invalid_coupon_is_rejected_and_a_coupon_that_stops_being_valid_is_dropped()
    {
        var (svc, _, catalog, pid) = Create(); var u = Guid.NewGuid();
        await svc.AddItemAsync(u, pid, 1, default);
        catalog.Setup(c => c.ValidateCouponAsync("BAD", It.IsAny<decimal>(), It.IsAny<IEnumerable<CouponLineArg>>(), It.IsAny<CancellationToken>())).ReturnsAsync(new CouponResult(false, "BAD", 0, "expired", null));
        await svc.Invoking(s => s.ApplyCouponAsync(u, "BAD", default)).Should().ThrowAsync<BusinessRuleException>();

        catalog.Setup(c => c.ValidateCouponAsync("MIN", It.IsAny<decimal>(), It.IsAny<IEnumerable<CouponLineArg>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((string code, decimal sub, IEnumerable<CouponLineArg> l, CancellationToken ct) => sub >= 200 ? new CouponResult(true, "MIN", 10, null, "fixed") : new CouponResult(false, "MIN", 0, "below minimum", null));
        await svc.AddItemAsync(u, pid, 1, default);                               // subtotal 200
        await svc.ApplyCouponAsync(u, "MIN", default);
        var cart = await svc.SetQuantityAsync(u, pid, 1, default);                 // subtotal 100 -> coupon no longer valid
        cart.CouponCode.Should().BeNull(); cart.Discount.Should().Be(0);
    }

    [Fact] public void Totals_are_computed_by_a_pipeline_of_delegates()
    {
        var cart = new CartDocument { Items = { new CartItem { UnitPrice = 100, Quantity = 2 } } };
        Func<CartDocument, decimal> discount = c => -20m; Func<CartDocument, decimal> tax = c => c.Subtotal * 0.1m;
        CartService.ComputeTotal(cart, discount, tax).Should().Be(200 - 20 + 20);
        CartService.ComputeTotal(cart, c => -1000m).Should().Be(0);               // never negative
    }
}

public class ValidatorTests
{
    private static PlaceOrderRequest Req(string pay = "card", string? token = "tok_ok", string ship = "standard", string zip = "560001") =>
        new(new AddressDto("A", "L1", null, "City", "ST", zip), ship, pay, token);

    [Fact] public void Valid_order_passes() => new PlaceOrderValidator().TestValidate(new PlaceOrderCommand(Req())).ShouldNotHaveAnyValidationErrors();
    [Fact] public void Unknown_payment_method_fails() => new PlaceOrderValidator().TestValidate(new PlaceOrderCommand(Req(pay: "bitcoin"))).ShouldHaveValidationErrorFor(x => x.Body.PaymentMethod);
    [Fact] public void Card_needs_a_token_but_COD_does_not()
    {
        new PlaceOrderValidator().TestValidate(new PlaceOrderCommand(Req(token: null))).ShouldHaveValidationErrorFor(x => x.Body.PaymentToken);
        new PlaceOrderValidator().TestValidate(new PlaceOrderCommand(Req(pay: "cod", token: null))).ShouldNotHaveValidationErrorFor(x => x.Body.PaymentToken);
    }
    [Fact] public void Unknown_shipping_method_fails() => new PlaceOrderValidator().TestValidate(new PlaceOrderCommand(Req(ship: "teleport"))).ShouldHaveValidationErrorFor(x => x.Body.ShippingMethod);
    [Fact] public void Bad_postal_code_fails() => new PlaceOrderValidator().TestValidate(new PlaceOrderCommand(Req(zip: "1"))).ShouldHaveValidationErrorFor(x => x.Body.ShippingAddress.PostalCode);

    [Fact] public void Product_validator_rejects_zero_price_and_compare_price_below_price()
    {
        var v = new CreateProductValidator();
        v.TestValidate(new CreateProductCommand(new CreateProductRequest("S", "N", null, 0, null, Guid.NewGuid(), Guid.NewGuid()))).ShouldHaveValidationErrorFor(x => x.Body.Price);
        v.TestValidate(new CreateProductCommand(new CreateProductRequest("S", "N", null, 100, 50, Guid.NewGuid(), Guid.NewGuid()))).ShouldHaveValidationErrorFor(x => x.Body.CompareAtPrice);
        v.TestValidate(new CreateProductCommand(new CreateProductRequest("S", "N", null, 100, 150, Guid.NewGuid(), Guid.NewGuid()))).ShouldNotHaveAnyValidationErrors();
    }
}
