using System.ComponentModel.DataAnnotations;
using Asp.Versioning;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Customer.Api.Clients;
using ECom.Customer.Api.Data;
using ECom.Customer.Api.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Customer.Api.Controllers;

public record UpdateProfileRequest([MaxLength(100)] string FirstName, [MaxLength(100)] string LastName, string? Phone, DateOnly? DateOfBirth);
public record AddressRequest([Required] string Label, [Required] string FullName, [Required] string Line1, string? Line2, [Required] string City, [Required] string State, [Required] string PostalCode, string Country = "India", string? Phone = null, bool IsDefault = false);
public record AddWishlistRequest(Guid ProductId);

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/customers"), Authorize]
public class CustomersController(CustomerDb db, ICurrentUser me, IAuthorizationService authz, IProductClient products) : ControllerBase
{
    private async Task<CustomerProfile> MyProfile(CancellationToken ct, bool track = true)
    {
        var q = track ? db.Customers : db.Customers.AsNoTracking();
        return await q.Include(c => c.Addresses).FirstOrDefaultAsync(c => c.UserId == me.UserId, ct) ?? throw new NotFoundException("Customer profile (it is created asynchronously after registration; retry in a moment)");
    }

    [HttpGet("me")]
    public async Task<IActionResult> Me(CancellationToken ct) { var c = await MyProfile(ct, false); return Ok(Dto(c)); }

    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe(UpdateProfileRequest r, CancellationToken ct)
    {
        var c = await MyProfile(ct); c.FirstName = r.FirstName; c.LastName = r.LastName; c.Phone = r.Phone; c.DateOfBirth = r.DateOfBirth;
        await db.SaveChangesAsync(ct); return Ok(Dto(c));
    }

    // ----- addresses -----
    [HttpGet("me/addresses")]
    public async Task<IActionResult> Addresses(CancellationToken ct) => Ok((await MyProfile(ct, false)).Addresses.OrderByDescending(a => a.IsDefault).ThenBy(a => a.Label));

    [HttpPost("me/addresses")]
    public async Task<IActionResult> AddAddress(AddressRequest r, CancellationToken ct)
    {
        var c = await MyProfile(ct);
        var a = new Address { CustomerProfileId = c.Id, Label = r.Label, FullName = r.FullName, Line1 = r.Line1, Line2 = r.Line2, City = r.City, State = r.State, PostalCode = r.PostalCode, Country = r.Country, Phone = r.Phone, IsDefault = r.IsDefault || c.Addresses.Count == 0 };
        if (a.IsDefault) foreach (var x in c.Addresses) x.IsDefault = false;
        db.Addresses.Add(a); await db.SaveChangesAsync(ct);
        return Created($"/api/v1/customers/me/addresses/{a.Id}", a);
    }

    [HttpPut("me/addresses/{id:guid}")]
    public async Task<IActionResult> UpdateAddress(Guid id, AddressRequest r, CancellationToken ct)
    {
        var c = await MyProfile(ct); var a = c.Addresses.FirstOrDefault(x => x.Id == id) ?? throw new NotFoundException("Address");
        a.Label = r.Label; a.FullName = r.FullName; a.Line1 = r.Line1; a.Line2 = r.Line2; a.City = r.City; a.State = r.State; a.PostalCode = r.PostalCode; a.Country = r.Country; a.Phone = r.Phone;
        if (r.IsDefault) foreach (var x in c.Addresses) x.IsDefault = x.Id == id;
        await db.SaveChangesAsync(ct); return Ok(a);
    }

    [HttpDelete("me/addresses/{id:guid}")]
    public async Task<IActionResult> DeleteAddress(Guid id, CancellationToken ct)
    {
        var c = await MyProfile(ct); var a = c.Addresses.FirstOrDefault(x => x.Id == id) ?? throw new NotFoundException("Address");
        db.Addresses.Remove(a); await db.SaveChangesAsync(ct); return NoContent();
    }

    // ----- wishlist -----
    [HttpGet("me/wishlist")]
    public async Task<IActionResult> Wishlist(CancellationToken ct)
    {
        var c = await db.Customers.AsNoTracking().FirstOrDefaultAsync(x => x.UserId == me.UserId, ct);
        if (c is null) return Ok(Array.Empty<object>());      // the profile is created asynchronously after registration (UserRegistered event): an empty wishlist is the right answer until then
        return Ok(await db.WishlistItems.AsNoTracking().Where(w => w.CustomerProfileId == c.Id).OrderByDescending(w => w.CreatedAt).Select(w => new { w.ProductId, w.ProductName, w.PriceAtAdd, addedAt = w.CreatedAt }).ToListAsync(ct));
    }

    [HttpPost("me/wishlist")]
    public async Task<IActionResult> AddWishlist(AddWishlistRequest r, CancellationToken ct)
    {
        var c = await db.Customers.FirstOrDefaultAsync(x => x.UserId == me.UserId, ct) ?? throw new NotFoundException("Customer profile");
        if (await db.WishlistItems.AnyAsync(w => w.CustomerProfileId == c.Id && w.ProductId == r.ProductId, ct)) throw new ConflictException("Product is already in the wishlist.");
        var p = await products.GetAsync(r.ProductId, ct);
        if (p is null || !p.IsActive) throw new NotFoundException("Product");
        db.WishlistItems.Add(new WishlistItem { CustomerProfileId = c.Id, ProductId = p.ProductId, ProductName = p.Name, PriceAtAdd = p.Price });
        await db.SaveChangesAsync(ct);
        return Created("/api/v1/customers/me/wishlist", new { p.ProductId, ProductName = p.Name, PriceAtAdd = p.Price });
    }

    [HttpDelete("me/wishlist/{productId:guid}")]
    public async Task<IActionResult> RemoveWishlist(Guid productId, CancellationToken ct)
    {
        var c = await db.Customers.FirstOrDefaultAsync(x => x.UserId == me.UserId, ct) ?? throw new NotFoundException("Customer profile");
        var w = await db.WishlistItems.FirstOrDefaultAsync(x => x.CustomerProfileId == c.Id && x.ProductId == productId, ct) ?? throw new NotFoundException("Wishlist item");
        db.WishlistItems.Remove(w); await db.SaveChangesAsync(ct); return NoContent();
    }

    // ----- staff / resource-based authorization -----
    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<object>> List([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? q = null, CancellationToken ct = default) =>
        await PagedList<object>.CreateAsync(db.Customers.AsNoTracking().Where(c => q == null || c.UserName.Contains(q) || c.Email.Contains(q)).OrderBy(c => c.UserName)
            .Select(c => (object)new { c.Id, c.UserId, c.UserName, c.Email, c.FirstName, c.LastName, c.CreatedAt }), page, pageSize, ct);

    /// <summary>Resource-based authorization: the owner or staff only (OwnerOrStaffHandler).</summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var c = await db.Customers.AsNoTracking().Include(x => x.Addresses).FirstOrDefaultAsync(x => x.Id == id, ct); if (c is null) return NotFound();
        var ok = await authz.AuthorizeAsync(User, c, new OwnerOrStaffRequirement());
        return ok.Succeeded ? Ok(Dto(c)) : Forbid();
    }

    private static object Dto(CustomerProfile c) => new { c.Id, c.UserId, c.UserName, c.Email, c.FirstName, c.LastName, c.Phone, c.DateOfBirth, addresses = c.Addresses };
}
