using System.ComponentModel.DataAnnotations;
using ECom.Common.Cqrs;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Order.Api.Data;
using ECom.Order.Api.Domain;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECom.Order.Api.Application;

public record AddressDto([Required] string FullName, [Required] string Line1, string? Line2, [Required] string City, [Required] string State, [Required] string PostalCode, string Country = "India", string? Phone = null);
public record PlaceOrderRequest([Required] AddressDto ShippingAddress, string ShippingMethod = "standard", [Required] string PaymentMethod = "card", string? PaymentToken = null, string? CouponCode = null);
public record PlacedOrderDto(Guid OrderId, string OrderNumber, string Status, decimal Subtotal, decimal Discount, decimal ShippingCost, decimal Total);

public record PlaceOrderCommand(PlaceOrderRequest Body) : ICommand<PlacedOrderDto>;
public record CancelOrderCommand(Guid OrderId) : ICommand<string>;

public class PlaceOrderValidator : AbstractValidator<PlaceOrderCommand>
{
    private static readonly string[] Methods = { "card", "upi", "wallet", "cod" };
    private static readonly string[] Ship = { "economy", "standard", "express" };
    public PlaceOrderValidator()
    {
        RuleFor(x => x.Body.PaymentMethod).Must(m => Methods.Contains(m.ToLowerInvariant())).WithMessage("PaymentMethod must be card, upi, wallet or cod");
        RuleFor(x => x.Body.ShippingMethod).Must(m => Ship.Contains(m.ToLowerInvariant())).WithMessage("ShippingMethod must be economy, standard or express");
        RuleFor(x => x.Body.PaymentToken).NotEmpty().When(x => !x.Body.PaymentMethod.Equals("cod", StringComparison.OrdinalIgnoreCase)).WithMessage("PaymentToken is required (use tok_ok / tok_decline / tok_flaky in this demo)");
        RuleFor(x => x.Body.ShippingAddress.PostalCode).NotEmpty().Length(4, 10);
    }
}

public class OrderCommandHandlers(OrderDb db, ICurrentUser user, ICartClient cart, ICatalogClient catalog, IShippingClient shipping, ReturnOrchestrator returns) :
    IRequestHandler<PlaceOrderCommand, PlacedOrderDto>, IRequestHandler<CancelOrderCommand, string>
{
    public async Task<PlacedOrderDto> Handle(PlaceOrderCommand c, CancellationToken ct)
    {
        var b = c.Body;
        // 1) the cart (Cart service, caller's token)
        var cartView = await cart.GetCartAsync(ct);
        if (cartView is null || cartView.Items.Count == 0) throw new BusinessRuleException("Your cart is empty.");

        // 2) re-price from the source of truth (Catalog, service token) - never trust cart prices
        var prices = (await catalog.PriceCheckAsync(cartView.Items.Select(i => i.ProductId), ct)).ToDictionary(p => p.ProductId);
        var order = new Domain.Order
        {
            OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(100000, 999999)}", UserId = user.UserId, UserEmail = user.Email ?? "",
            PaymentMethod = b.PaymentMethod.ToLowerInvariant(), ShippingMethod = b.ShippingMethod.ToLowerInvariant(),
            ShippingAddress = new OrderAddress { FullName = b.ShippingAddress.FullName, Line1 = b.ShippingAddress.Line1, Line2 = b.ShippingAddress.Line2, City = b.ShippingAddress.City, State = b.ShippingAddress.State, PostalCode = b.ShippingAddress.PostalCode, Country = b.ShippingAddress.Country, Phone = b.ShippingAddress.Phone }
        };
        foreach (var i in cartView.Items)
        {
            if (!prices.TryGetValue(i.ProductId, out var p) || !p.IsActive) throw new BusinessRuleException($"'{i.Name}' is no longer available.");
            order.Items.Add(new OrderItem { ProductId = p.ProductId, Sku = p.Sku, Name = p.Name, UnitPrice = p.Price, Quantity = i.Quantity });
        }
        order.Subtotal = order.Items.Sum(i => i.LineTotal);

        // 3) coupon
        var code = b.CouponCode ?? cartView.CouponCode;
        if (!string.IsNullOrWhiteSpace(code))
        {
            var v = await catalog.ValidateCouponAsync(code, order.Subtotal, order.Items.Select(i => (object)new { i.ProductId, i.Quantity, i.UnitPrice }), ct);
            if (!v.Valid) throw new BusinessRuleException($"Coupon rejected: {v.Message}");
            order.CouponCode = v.Code; order.Discount = v.Discount;
        }

        // 4) shipping cost
        var quote = await shipping.QuoteAsync(order.ShippingMethod, order.TotalQuantity, ct);
        order.ShippingCost = quote?.Cost ?? 0;
        order.Total = order.Subtotal - order.Discount + order.ShippingCost;

        // 5) persist order + saga + outbox messages in ONE transaction (Outbox pattern)
        db.Orders.Add(order);
        db.Sagas.Add(new OrderSaga { OrderId = order.Id, State = SagaState.AwaitingInventory, PaymentToken = b.PaymentToken });
        db.Enqueue(new ReserveInventoryCommand(order.Id, order.Items.Select(i => new StockLine(i.ProductId, i.Quantity)).ToArray()), MessageRoute.Rabbit(Rabbit.CommandsExchange, Rabbit.KeyReserveInventory));
        db.Enqueue(new OrderPlaced(order.Id, order.OrderNumber, order.UserId, order.UserEmail, order.Total, order.CouponCode,
            order.Items.Select(i => new OrderLine(i.ProductId, i.Sku, i.Name, i.Quantity, i.UnitPrice)).ToArray()), MessageRoute.Kafka(Topics.OrderEvents, order.Id.ToString()));
        await db.SaveChangesAsync(ct);
        return new PlacedOrderDto(order.Id, order.OrderNumber, order.Status.ToString(), order.Subtotal, order.Discount, order.ShippingCost, order.Total);
    }

    /// <summary>Customer cancels a CONFIRMED (not yet shipped) order: auto-approved cancellation return -> refund -> restock.</summary>
    public async Task<string> Handle(CancelOrderCommand c, CancellationToken ct)
    {
        var o = await db.Orders.Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == c.OrderId, ct) ?? throw new NotFoundException("Order");
        if (o.UserId != user.UserId && !user.IsStaff) throw new ForbiddenException("You can only cancel your own orders.");
        if (o.Status == OrderStatus.Pending) throw new ConflictException("The order is still being processed. Try again in a few seconds.");
        if (o.Status != OrderStatus.Confirmed) throw new BusinessRuleException($"An order in status {o.Status} cannot be cancelled (shipped orders must be returned).");
        if (await db.Returns.AnyAsync(r => r.OrderId == o.Id && r.IsCancellation, ct)) throw new ConflictException("Cancellation already requested.");

        var r = new ReturnRequest { OrderId = o.Id, OrderNumber = o.OrderNumber, UserId = o.UserId, UserEmail = o.UserEmail, Reason = "Order cancelled by customer", IsCancellation = true, RefundAmount = o.Total, Status = ReturnStatus.Approved };
        foreach (var i in o.Items) r.Items.Add(new ReturnItem { OrderItemId = i.Id, ProductId = i.ProductId, Quantity = i.Quantity });
        db.Returns.Add(r);
        await db.SaveChangesAsync(ct);                                   // the saga driver loads the row from the DB, so persist it first
        await returns.ApplyAsync(r.Id, ReturnEvent.MarkReceived, ct);    // nothing to wait for: go straight to the refund step
        await db.SaveChangesAsync(ct);
        return r.Id.ToString();
    }
}
