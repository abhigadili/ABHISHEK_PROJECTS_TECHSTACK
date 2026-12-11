using Dapper;
using ECom.Catalog.Api.Data;
using ECom.Catalog.Api.Domain;
using ECom.Common.Cqrs;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Messaging;
using FluentValidation;
using Mapster;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECom.Catalog.Api.Application;

// ======================= COMMANDS (write side: EF Core) =======================
public record CreateProductCommand(CreateProductRequest Body) : ICommand<ProductDto>;
public record UpdateProductCommand(Guid Id, UpdateProductRequest Body) : ICommand<ProductDto>;
public record PatchProductCommand(Guid Id, ProductPatchDto Patch) : ICommand<ProductDto>;
public record DeleteProductCommand(Guid Id) : ICommand<bool>;
public record BulkPriceChangeCommand(Guid CategoryId, decimal PercentChange) : ICommand<int>;

public class CreateProductValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductValidator()
    {
        RuleFor(x => x.Body.Sku).NotEmpty().MaximumLength(40);
        RuleFor(x => x.Body.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Body.Price).GreaterThan(0);
        RuleFor(x => x.Body.CompareAtPrice).GreaterThan(x => x.Body.Price).When(x => x.Body.CompareAtPrice.HasValue).WithMessage("CompareAtPrice must exceed Price");
    }
}

public static class Slug { public static string Of(string s) => new string(s.ToLowerInvariant().Select(c => char.IsLetterOrDigit(c) ? c : '-').ToArray()).Trim('-'); }

public class ProductHandlers(CatalogDb db, ICurrentUser user, CacheInvalidator cache) :
    IRequestHandler<CreateProductCommand, ProductDto>, IRequestHandler<UpdateProductCommand, ProductDto>,
    IRequestHandler<PatchProductCommand, ProductDto>, IRequestHandler<DeleteProductCommand, bool>, IRequestHandler<BulkPriceChangeCommand, int>
{
    public async Task<ProductDto> Handle(CreateProductCommand c, CancellationToken ct)
    {
        var b = c.Body;
        if (await db.Products.IgnoreQueryFilters().AnyAsync(p => p.Sku == b.Sku, ct)) throw new ConflictException($"SKU '{b.Sku}' already exists.");
        if (!await db.Categories.AnyAsync(x => x.Id == b.CategoryId, ct)) throw new NotFoundException("Category");
        if (!await db.Brands.AnyAsync(x => x.Id == b.BrandId, ct)) throw new NotFoundException("Brand");

        var p = new Product
        {
            Sku = b.Sku, Name = b.Name, Slug = Slug.Of(b.Name), Description = b.Description, Price = b.Price, CompareAtPrice = b.CompareAtPrice,
            CategoryId = b.CategoryId, BrandId = b.BrandId, WeightKg = b.WeightKg, Dimensions = new Dimensions { LengthCm = b.LengthCm, WidthCm = b.WidthCm, HeightCm = b.HeightCm },
            Detail = new ProductDetail { SpecsJson = b.SpecsJson, LongDescription = b.LongDescription }
        };
        db.Products.Add(p);
        db.Entry(p).Property("CreatedBy").CurrentValue = user.UserName;                       // shadow property
        foreach (var name in (b.Tags ?? Array.Empty<string>()).Select(t => t.Trim().ToLowerInvariant()).Distinct())
            p.Tags.Add(await db.Tags.FirstOrDefaultAsync(t => t.Name == name, ct) ?? new Tag { Name = name });
        // Outbox: ProductCreated is saved in the SAME transaction as the product.
        db.Enqueue(new ProductCreated(p.Id, p.Sku, p.Name, p.Price, b.InitialStock, b.ReorderLevel), MessageRoute.Kafka(Topics.ProductEvents, p.Id.ToString()));
        await db.SaveChangesAsync(ct);
        return p.Adapt<ProductDto>();
    }

    public async Task<ProductDto> Handle(UpdateProductCommand c, CancellationToken ct)
    {
        var p = await db.Products.FirstOrDefaultAsync(x => x.Id == c.Id, ct) ?? throw new NotFoundException("Product");
        var b = c.Body;
        p.Name = b.Name; p.Slug = Slug.Of(b.Name); p.Description = b.Description; p.Price = b.Price; p.CompareAtPrice = b.CompareAtPrice;
        p.CategoryId = b.CategoryId; p.BrandId = b.BrandId; p.IsActive = b.IsActive; p.WeightKg = b.WeightKg;
        db.Enqueue(new ProductUpdated(p.Id, p.Name, p.Price, p.IsActive), MessageRoute.Kafka(Topics.ProductEvents, p.Id.ToString()));
        await db.SaveChangesAsync(ct);                                                         // optimistic concurrency via ConcurrencyStamp
        await cache.InvalidateAsync(CacheKeys.Product(p.Id));
        return p.Adapt<ProductDto>();
    }

    public async Task<ProductDto> Handle(PatchProductCommand c, CancellationToken ct)
    {
        var p = await db.Products.FirstOrDefaultAsync(x => x.Id == c.Id, ct) ?? throw new NotFoundException("Product");
        if (c.Patch.Name is { } n) { p.Name = n; p.Slug = Slug.Of(n); }
        if (c.Patch.Description is { } d) p.Description = d;
        if (c.Patch.Price is { } pr) { if (pr <= 0) throw new BusinessRuleException("Price must be positive"); p.Price = pr; }
        if (c.Patch.IsActive is { } a) p.IsActive = a;
        if (c.Patch.CompareAtPrice is { } cp) p.CompareAtPrice = cp;
        db.Enqueue(new ProductUpdated(p.Id, p.Name, p.Price, p.IsActive), MessageRoute.Kafka(Topics.ProductEvents, p.Id.ToString()));
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(CacheKeys.Product(p.Id));
        return p.Adapt<ProductDto>();
    }

    public async Task<bool> Handle(DeleteProductCommand c, CancellationToken ct)
    {
        var p = await db.Products.FirstOrDefaultAsync(x => x.Id == c.Id, ct);
        if (p is null) return false;
        db.Products.Remove(p);                                                                 // interceptor turns this into a soft delete
        db.Enqueue(new ProductDeleted(p.Id), MessageRoute.Kafka(Topics.ProductEvents, p.Id.ToString()));
        await db.SaveChangesAsync(ct);
        await cache.InvalidateAsync(CacheKeys.Product(p.Id));
        return true;
    }

    /// <summary>EF Core 7+ bulk update: one UPDATE statement, no entity loading.</summary>
    public async Task<int> Handle(BulkPriceChangeCommand c, CancellationToken ct)
    {
        var factor = 1 + c.PercentChange / 100m;
        var ids = await db.Products.Where(p => p.CategoryId == c.CategoryId).Select(p => p.Id).ToListAsync(ct);
        var n = await db.Products.Where(p => p.CategoryId == c.CategoryId).ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, p => Math.Round(p.Price * factor, 2)), ct);
        await cache.InvalidateAsync(ids.Select(CacheKeys.Product).ToArray());
        return n;
    }
}

// ======================= QUERIES (read side: Dapper) =======================
public record SearchProductsQuery(ProductSearch Search) : IQuery<PagedList<ProductListItem>>;
public record GetProductQuery(Guid Id) : IQuery<ProductDetailDto?>, ICacheableQuery
{
    public string CacheKey => CacheKeys.Product(Id);
    public TimeSpan L1 => TimeSpan.FromSeconds(60);
    public TimeSpan L2 => TimeSpan.FromMinutes(5);
}
public record PriceCheckQuery(Guid[] Ids) : IQuery<List<PriceCheckItem>>;

public class ProductQueryHandlers(IDbConnectionFactory conns, CatalogDb db) :
    IRequestHandler<SearchProductsQuery, PagedList<ProductListItem>>, IRequestHandler<GetProductQuery, ProductDetailDto?>, IRequestHandler<PriceCheckQuery, List<PriceCheckItem>>
{
    private static readonly Dictionary<string, string> SortColumns = new(StringComparer.OrdinalIgnoreCase)
    { ["price"] = "p.Price", ["name"] = "p.Name", ["rating"] = "p.AverageRating", ["newest"] = "p.CreatedAt" };   // whitelist: no SQL injection through ORDER BY

    public async Task<PagedList<ProductListItem>> Handle(SearchProductsQuery q, CancellationToken ct)
    {
        var s = q.Search; var page = Math.Max(1, s.Page); var size = Math.Clamp(s.PageSize, 1, 100);
        var order = SortColumns.GetValueOrDefault(s.Sort ?? "newest", "p.CreatedAt") + (s.Desc ? " DESC" : " ASC");
        var where = @"p.IsDeleted = 0 AND p.IsActive = 1
            AND (@Q IS NULL OR p.Name LIKE @Like OR p.Sku = @Q OR p.Description LIKE @Like)
            AND (@CategoryId IS NULL OR p.CategoryId = @CategoryId) AND (@BrandId IS NULL OR p.BrandId = @BrandId)
            AND (@MinPrice IS NULL OR p.Price >= @MinPrice) AND (@MaxPrice IS NULL OR p.Price <= @MaxPrice) AND (@MinRating IS NULL OR p.AverageRating >= @MinRating)";
        var sql = $@"SELECT p.Id, p.Sku, p.Name, p.Slug, p.Price, p.CompareAtPrice, p.ImageUrl, p.AverageRating, p.RatingCount, p.IsActive, p.CategoryId, c.Name AS CategoryName, p.BrandId, b.Name AS BrandName
            FROM Products p JOIN Categories c ON c.Id = p.CategoryId JOIN Brands b ON b.Id = p.BrandId WHERE {where} ORDER BY {order}, p.Id LIMIT @Take OFFSET @Skip;
            SELECT COUNT(*) FROM Products p WHERE {where};";
        using var c = await conns.OpenAsync(ct);
        using var multi = await ((System.Data.Common.DbConnection)c).QueryMultipleAsync(sql, new
        { s.Q, Like = s.Q is null ? null : $"%{s.Q}%", s.CategoryId, s.BrandId, s.MinPrice, s.MaxPrice, s.MinRating, Take = size, Skip = (page - 1) * size });
        var items = (await multi.ReadAsync<ProductListItem>()).ToList();
        var total = await multi.ReadFirstAsync<int>();
        return new PagedList<ProductListItem>(items, page, size, total);
    }

    public async Task<ProductDetailDto?> Handle(GetProductQuery q, CancellationToken ct)
    {
        using var c = await conns.OpenAsync(ct);
        var row = await c.QueryFirstOrDefaultAsync<dynamic>(@"SELECT p.Id, p.Sku, p.Name, p.Slug, p.Description, p.Price, p.CompareAtPrice, p.ImageUrl, p.WeightKg, p.AverageRating, p.RatingCount, p.IsActive,
              p.CategoryId, c.Name AS CategoryName, p.BrandId, b.Name AS BrandName, p.LengthCm, p.WidthCm, p.HeightCm, d.SpecsJson, d.LongDescription, p.ConcurrencyStamp
            FROM Products p JOIN Categories c ON c.Id = p.CategoryId JOIN Brands b ON b.Id = p.BrandId LEFT JOIN ProductDetails d ON d.ProductId = p.Id
            WHERE p.Id = @Id AND p.IsDeleted = 0", new { q.Id });
        if (row is null) return null;
        var tags = (await c.QueryAsync<string>("SELECT t.Name FROM Tags t JOIN ProductTags pt ON pt.TagId = t.Id WHERE pt.ProductId = @Id ORDER BY t.Name", new { q.Id })).ToList();
        return new ProductDetailDto(row.Id, row.Sku, row.Name, row.Slug, row.Description, row.Price, row.CompareAtPrice, row.ImageUrl, row.WeightKg, (double)row.AverageRating, (int)row.RatingCount, (bool)row.IsActive,
            row.CategoryId, row.CategoryName, row.BrandId, row.BrandName, row.LengthCm, row.WidthCm, row.HeightCm, row.SpecsJson, row.LongDescription, tags, row.ConcurrencyStamp);
    }

    public async Task<List<PriceCheckItem>> Handle(PriceCheckQuery q, CancellationToken ct) =>
        await db.Products.AsNoTracking().Where(p => q.Ids.Contains(p.Id)).Select(p => new PriceCheckItem(p.Id, p.Sku, p.Name, p.Price, p.IsActive, p.WeightKg)).ToListAsync(ct);
}
