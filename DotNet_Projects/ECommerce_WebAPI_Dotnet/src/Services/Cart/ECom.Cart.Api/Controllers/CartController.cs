using System.ComponentModel.DataAnnotations;
using Asp.Versioning;
using ECom.Cart.Api.Application;
using ECom.Cart.Api.Domain;
using ECom.Common.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Cart.Api.Controllers;

public record AddItemRequest(Guid ProductId, [Range(1, 50)] int Quantity = 1);
public record SetQtyRequest([Range(0, 50)] int Quantity);
public record ApplyCouponRequest([Required] string Code);

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/cart"), Authorize]
public class CartController(CartService cart, ICurrentUser me, CartActivityLogger activity) : ControllerBase
{
    private async Task<IActionResult> Run(Func<Task<CartDocument>> op)
    {
        cart.ItemAdded += activity.OnItemAdded;
        try { return Ok(View(await op())); }
        finally { cart.ItemAdded -= activity.OnItemAdded; }
    }

    [HttpGet] public Task<IActionResult> Get(CancellationToken ct) => Run(() => cart.GetAsync(me.UserId, ct));
    [HttpPost("items")] public Task<IActionResult> Add(AddItemRequest r, CancellationToken ct) => Run(() => cart.AddItemAsync(me.UserId, r.ProductId, r.Quantity, ct));
    [HttpPut("items/{productId:guid}")] public Task<IActionResult> SetQty(Guid productId, SetQtyRequest r, CancellationToken ct) => Run(() => cart.SetQuantityAsync(me.UserId, productId, r.Quantity, ct));
    [HttpDelete("items/{productId:guid}")] public Task<IActionResult> Remove(Guid productId, CancellationToken ct) => Run(() => cart.RemoveItemAsync(me.UserId, productId, ct));
    [HttpPost("coupon")] public Task<IActionResult> Apply(ApplyCouponRequest r, CancellationToken ct) => Run(() => cart.ApplyCouponAsync(me.UserId, r.Code, ct));
    [HttpDelete("coupon")] public Task<IActionResult> RemoveCoupon(CancellationToken ct) => Run(() => cart.RemoveCouponAsync(me.UserId, ct));
    [HttpDelete] public async Task<IActionResult> Clear(CancellationToken ct) { await cart.ClearAsync(me.UserId, ct); return NoContent(); }

    private static object View(CartDocument c) => new { c.UserId, items = c.Items.Select(i => new { i.ProductId, i.Sku, i.Name, i.UnitPrice, i.Quantity, i.LineTotal }), c.CouponCode, c.Subtotal, c.Discount, c.Total, c.ItemCount, c.UpdatedAt };
}
