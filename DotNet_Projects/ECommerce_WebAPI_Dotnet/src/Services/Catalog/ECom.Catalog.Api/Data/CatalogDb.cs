using ECom.Catalog.Api.Domain;
using ECom.Common.Persistence;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Catalog.Api.Data;

public class CatalogDb(DbContextOptions<CatalogDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Brand> Brands => Set<Brand>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductDetail> ProductDetails => Set<ProductDetail>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();

        b.Entity<Category>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasOne(x => x.Parent).WithMany(x => x.Children).HasForeignKey(x => x.ParentId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Brand>(e => e.HasIndex(x => x.Slug).IsUnique());
        b.Entity<Tag>(e => e.HasIndex(x => x.Name).IsUnique());

        b.Entity<Product>(e =>
        {
            e.HasIndex(x => x.Sku).IsUnique();
            e.HasIndex(x => new { x.CategoryId, x.BrandId, x.IsActive });
            e.Property(x => x.Price).HasPrecision(12, 2);
            e.Property(x => x.CompareAtPrice).HasPrecision(12, 2);
            e.Property(x => x.WeightKg).HasPrecision(8, 3);
            e.OwnsOne(x => x.Dimensions, d =>                                    // owned type
            {
                d.Property(p => p.LengthCm).HasPrecision(8, 2).HasColumnName("LengthCm");
                d.Property(p => p.WidthCm).HasPrecision(8, 2).HasColumnName("WidthCm");
                d.Property(p => p.HeightCm).HasPrecision(8, 2).HasColumnName("HeightCm");
            });
            e.Property<string?>("CreatedBy").HasMaxLength(100);                  // shadow property
            e.HasOne(x => x.Category).WithMany(c => c.Products).HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Brand).WithMany(c => c.Products).HasForeignKey(x => x.BrandId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Detail).WithOne(d => d.Product).HasForeignKey<ProductDetail>(d => d.ProductId);   // 1:1
            e.HasMany(x => x.Tags).WithMany(t => t.Products).UsingEntity<Dictionary<string, object>>("ProductTags",     // N:M
                r => r.HasOne<Tag>().WithMany().HasForeignKey("TagId"),
                l => l.HasOne<Product>().WithMany().HasForeignKey("ProductId"));
        });

        b.Entity<Coupon>(e =>
        {
            e.HasDiscriminator<string>("CouponType").HasValue<PercentageCoupon>("percentage").HasValue<FixedAmountCoupon>("fixed")
             .HasValue<TieredCoupon>("tiered").HasValue<BogoCoupon>("bogo");
            e.HasIndex(x => x.Code).IsUnique();
            e.Ignore(x => x.StrategyKey);
            e.Property(x => x.MinOrderAmount).HasPrecision(12, 2);
        });
        b.Entity<PercentageCoupon>().Property(x => x.Percent).HasPrecision(5, 2);
        b.Entity<PercentageCoupon>().Property(x => x.MaxDiscount).HasPrecision(12, 2);
        b.Entity<FixedAmountCoupon>().Property(x => x.Amount).HasPrecision(12, 2);

        b.ApplyEntityConventions();   // soft-delete query filter + concurrency token on every Entity
    }
}

public class CatalogDbFactory : IDesignTimeDbContextFactory<CatalogDb>
{
    public CatalogDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<CatalogDb>().UseMySql("Server=127.0.0.1;Database=ecom_catalog;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}

/// <summary>EF Core compiled queries: pre-translated LINQ for the hottest lookups.</summary>
public static class CompiledQueries
{
    public static readonly Func<CatalogDb, Guid, Task<Product?>> ProductById =
        EF.CompileAsyncQuery((CatalogDb db, Guid id) => db.Products.Include(p => p.Detail).Include(p => p.Tags).FirstOrDefault(p => p.Id == id));

    public static readonly Func<CatalogDb, string, Task<Coupon?>> CouponByCode =
        EF.CompileAsyncQuery((CatalogDb db, string code) => db.Coupons.AsNoTracking().FirstOrDefault(c => c.Code == code));
}
