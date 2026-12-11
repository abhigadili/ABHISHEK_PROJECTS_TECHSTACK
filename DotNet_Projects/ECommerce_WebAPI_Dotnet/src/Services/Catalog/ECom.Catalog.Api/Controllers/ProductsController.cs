using Asp.Versioning;
using ECom.Catalog.Api.Application;
using ECom.Catalog.Api.Data;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Net.Http.Headers;

namespace ECom.Catalog.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/products")]
public class ProductsController(IMediator mediator, IWebHostEnvironment env) : ControllerBase
{
    /// <summary>Search/filter/sort/page products (Dapper read model). Public.</summary>
    [HttpGet, AllowAnonymous]
    public async Task<PagedList<ProductListItem>> Search([FromQuery] string? q, [FromQuery] Guid? categoryId, [FromQuery] Guid? brandId, [FromQuery] decimal? minPrice, [FromQuery] decimal? maxPrice,
        [FromQuery] double? minRating, [FromQuery] string? sort, [FromQuery] bool desc = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => await mediator.Send(new SearchProductsQuery(new ProductSearch(q, categoryId, brandId, minPrice, maxPrice, minRating, sort, desc, page, pageSize)), ct);

    /// <summary>Product detail. Cached (L1 memory + L2 Redis) and supports ETag / If-None-Match (304).</summary>
    [HttpGet("{id:guid}"), AllowAnonymous]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var p = await mediator.Send(new GetProductQuery(id), ct);
        if (p is null) return NotFound();
        var etag = new EntityTagHeaderValue($"\"{p.ConcurrencyStamp:N}\"");
        if (Request.Headers.IfNoneMatch.Any(v => v == etag.Tag)) return StatusCode(StatusCodes.Status304NotModified);
        Response.Headers.ETag = etag.Tag.ToString();
        Response.Headers.CacheControl = "private,max-age=30";   // private: the server-side ResponseCaching middleware must NOT keep a copy, or a deleted product would stay visible after invalidation
        return Ok(p);
    }

    /// <summary>Current price / activity for a set of products (used by Cart and Order services). Public data.</summary>
    [HttpPost("price-check"), AllowAnonymous]
    public async Task<List<PriceCheckItem>> PriceCheck(PriceCheckRequest r, CancellationToken ct) => await mediator.Send(new PriceCheckQuery(r.ProductIds), ct);

    [HttpPost, Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> Create(CreateProductRequest r, CancellationToken ct)
    { var p = await mediator.Send(new CreateProductCommand(r), ct); return CreatedAtAction(nameof(Get), new { id = p.Id, version = "1" }, p); }

    [HttpPut("{id:guid}"), Authorize(Policy = Policies.Staff)]
    public async Task<ProductDto> Update(Guid id, UpdateProductRequest r, CancellationToken ct) => await mediator.Send(new UpdateProductCommand(id, r), ct);

    /// <summary>RFC 6902 JSON Patch, e.g. [{"op":"replace","path":"/price","value":999}]. Only whitelisted fields (ProductPatchDto).</summary>
    [HttpPatch("{id:guid}"), Authorize(Policy = Policies.Staff), Consumes("application/json-patch+json")]
    public async Task<IActionResult> Patch(Guid id, [FromBody] JsonPatchDocument<ProductPatchDto> patch, CancellationToken ct)
    {
        var dto = new ProductPatchDto(); patch.ApplyTo(dto, ModelState);
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        return Ok(await mediator.Send(new PatchProductCommand(id, dto), ct));
    }

    [HttpDelete("{id:guid}"), Authorize(Policy = Policies.AdminOnly)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) => await mediator.Send(new DeleteProductCommand(id), ct) ? NoContent() : NotFound();

    /// <summary>Bulk price change for a whole category with one SQL UPDATE (ExecuteUpdate).</summary>
    [HttpPost("bulk-price"), Authorize(Policy = Policies.AdminOnly)]
    public async Task<IActionResult> BulkPrice(BulkPriceRequest r, CancellationToken ct) => Ok(new { updated = await mediator.Send(new BulkPriceChangeCommand(r.CategoryId, r.PercentChange), ct) });

    /// <summary>Upload a product image (multipart/form-data) to the local uploads folder.</summary>
    [HttpPost("{id:guid}/image"), Authorize(Policy = Policies.Staff), RequestSizeLimit(5_000_000)]
    public async Task<IActionResult> UploadImage(Guid id, IFormFile file, [FromServices] CatalogDb db, [FromServices] CacheInvalidator cache, CancellationToken ct)
    {
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (file.Length == 0 || ext is not (".png" or ".jpg" or ".jpeg" or ".webp")) return BadRequest("Only png/jpg/webp images up to 5MB are allowed.");
        var p = await db.Products.FirstOrDefaultAsync(x => x.Id == id, ct); if (p is null) return NotFound();
        var dir = Path.Combine(env.ContentRootPath, "uploads", "products"); Directory.CreateDirectory(dir);
        var name = $"{id:N}{ext}";
        await using (var fs = System.IO.File.Create(Path.Combine(dir, name))) await file.CopyToAsync(fs, ct);   // streamed to disk
        p.ImageUrl = $"/uploads/products/{name}"; await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(CacheKeys.Product(id));
        return Ok(new { p.ImageUrl });
    }

    /// <summary>Raw SQL through EF (FromSqlInterpolated): exact SKU lookup including soft-deleted rows. Staff only.</summary>
    [HttpGet("by-sku/{sku}"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> BySku(string sku, [FromServices] CatalogDb db, CancellationToken ct)
    {
        var p = await db.Products.FromSqlInterpolated($"SELECT * FROM Products WHERE Sku = {sku}").IgnoreQueryFilters().AsNoTracking().Select(x => new { x.Id, x.Sku, x.Name, x.IsDeleted }).FirstOrDefaultAsync(ct);
        return p is null ? NotFound() : Ok(p);
    }
}
