using System.ComponentModel.DataAnnotations;

namespace ECom.Catalog.Api.Application;

public record ProductListItem(Guid Id, string Sku, string Name, string Slug, decimal Price, decimal? CompareAtPrice, string? ImageUrl, double AverageRating, int RatingCount, bool IsActive, Guid CategoryId, string CategoryName, Guid BrandId, string BrandName);
public record ProductDetailDto(Guid Id, string Sku, string Name, string Slug, string? Description, decimal Price, decimal? CompareAtPrice, string? ImageUrl, decimal WeightKg, double AverageRating, int RatingCount, bool IsActive,
    Guid CategoryId, string CategoryName, Guid BrandId, string BrandName, decimal LengthCm, decimal WidthCm, decimal HeightCm, string? SpecsJson, string? LongDescription, IReadOnlyList<string> Tags, Guid ConcurrencyStamp);
public record ProductDto(Guid Id, string Sku, string Name, string Slug, string? Description, decimal Price, decimal? CompareAtPrice, bool IsActive, Guid CategoryId, Guid BrandId, string? ImageUrl, double AverageRating, int RatingCount);

public record CreateProductRequest([Required, MaxLength(40)] string Sku, [Required, MaxLength(200)] string Name, string? Description, [Range(0.01, 10000000)] decimal Price, decimal? CompareAtPrice,
    Guid CategoryId, Guid BrandId, decimal WeightKg = 0, decimal LengthCm = 0, decimal WidthCm = 0, decimal HeightCm = 0, string? SpecsJson = null, string? LongDescription = null, string[]? Tags = null,
    [Range(0, 1000000)] int InitialStock = 0, int ReorderLevel = 5);
public record UpdateProductRequest([Required, MaxLength(200)] string Name, string? Description, [Range(0.01, 10000000)] decimal Price, decimal? CompareAtPrice, Guid CategoryId, Guid BrandId, bool IsActive, decimal WeightKg);
/// <summary>Whitelist of fields that PATCH (JSON Patch) may change.</summary>
public class ProductPatchDto { public string? Name { get; set; } public string? Description { get; set; } public decimal? Price { get; set; } public bool? IsActive { get; set; } public decimal? CompareAtPrice { get; set; } }

public record ProductSearch(string? Q, Guid? CategoryId, Guid? BrandId, decimal? MinPrice, decimal? MaxPrice, double? MinRating, string? Sort, bool Desc, int Page, int PageSize);
public record PriceCheckRequest(Guid[] ProductIds);
public record PriceCheckItem(Guid ProductId, string Sku, string Name, decimal Price, bool IsActive, decimal WeightKg);

public record CategoryDto(Guid Id, string Name, string Slug, string? Description, Guid? ParentId);
public record BrandDto(Guid Id, string Name, string Slug, string? Description, string? LogoUrl);
public record UpsertCategoryRequest([Required, MaxLength(120)] string Name, string? Description, Guid? ParentId);
public record UpsertBrandRequest([Required, MaxLength(120)] string Name, string? Description, string? LogoUrl);

public record CouponDto(Guid Id, string Code, string Type, string? Description, decimal MinOrderAmount, int? MaxUses, int UsedCount, DateTime ValidFrom, DateTime ValidTo, bool IsActive, decimal? Percent, decimal? MaxDiscount, decimal? Amount, string? Tiers);
public record CreateCouponRequest([Required, MaxLength(40)] string Code, [Required] string Type, string? Description, decimal MinOrderAmount, int? MaxUses, DateTime? ValidFrom, DateTime? ValidTo, decimal? Percent, decimal? MaxDiscount, decimal? Amount, string? Tiers);
public record ValidateCouponRequest([Required] string Code, decimal Subtotal, List<CouponLineDto>? Lines);
public record CouponLineDto(Guid ProductId, int Quantity, decimal UnitPrice);
public record BulkPriceRequest(Guid CategoryId, [Range(-90, 500)] decimal PercentChange);
