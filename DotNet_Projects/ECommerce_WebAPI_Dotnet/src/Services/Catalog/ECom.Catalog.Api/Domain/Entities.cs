using System.ComponentModel.DataAnnotations;
using ECom.Common.Domain;

namespace ECom.Catalog.Api.Domain;

public class Category : Entity
{
    [MaxLength(120)] public string Name { get; set; } = "";
    [MaxLength(140)] public string Slug { get; set; } = "";
    [MaxLength(500)] public string? Description { get; set; }
    public Guid? ParentId { get; set; }
    public Category? Parent { get; set; }
    public List<Category> Children { get; set; } = new();
    public List<Product> Products { get; set; } = new();
}

public class Brand : Entity
{
    [MaxLength(120)] public string Name { get; set; } = "";
    [MaxLength(140)] public string Slug { get; set; } = "";
    [MaxLength(500)] public string? Description { get; set; }
    [MaxLength(300)] public string? LogoUrl { get; set; }
    public List<Product> Products { get; set; } = new();
}

public class Tag : Entity
{
    [MaxLength(60)] public string Name { get; set; } = "";
    public List<Product> Products { get; set; } = new();   // many-to-many (skip navigation)
}

/// <summary>Owned value object (stored in the Products table).</summary>
public class Dimensions
{
    public decimal LengthCm { get; set; }
    public decimal WidthCm { get; set; }
    public decimal HeightCm { get; set; }
}

public class Product : Entity
{
    [MaxLength(40)] public string Sku { get; set; } = "";
    [MaxLength(200)] public string Name { get; set; } = "";
    [MaxLength(220)] public string Slug { get; set; } = "";
    [MaxLength(2000)] public string? Description { get; set; }
    public decimal Price { get; set; }
    public decimal? CompareAtPrice { get; set; }
    public bool IsActive { get; set; } = true;
    [MaxLength(300)] public string? ImageUrl { get; set; }
    public decimal WeightKg { get; set; }
    public double AverageRating { get; set; }
    public int RatingCount { get; set; }
    public Guid CategoryId { get; set; }
    public Category? Category { get; set; }
    public Guid BrandId { get; set; }
    public Brand? Brand { get; set; }
    public Dimensions Dimensions { get; set; } = new();                // owned type
    public ProductDetail? Detail { get; set; }                         // 1:1
    public List<Tag> Tags { get; set; } = new();                        // N:M
}

/// <summary>1:1 dependent of Product: heavy, rarely-read content (specs JSON).</summary>
public class ProductDetail : Entity
{
    public Guid ProductId { get; set; }
    public Product? Product { get; set; }
    public string? SpecsJson { get; set; }
    public string? LongDescription { get; set; }
}
