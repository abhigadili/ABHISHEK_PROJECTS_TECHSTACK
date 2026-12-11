using System.Security.Cryptography;
using System.Text;
using ECom.Catalog.Api.Application;
using ECom.Catalog.Api.Domain;
using ECom.Contracts;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;

namespace ECom.Catalog.Api.Data;

/// <summary>Idempotent demo data: categories, brands, ~34 products (+ProductCreated outbox events so Inventory creates stock) and coupons.</summary>
public static class CatalogSeeder
{
    private static Guid Det(string s) => new(MD5.HashData(Encoding.UTF8.GetBytes("ecom:" + s)));
    public static Guid CategoryId(string name) => Det("cat:" + name);
    public static Guid ProductId(string sku) => Det("prod:" + sku);

    public static async Task SeedAsync(CatalogDb db)
    {
        if (await db.Categories.AnyAsync()) return;
        var cats = new[] { "Electronics", "Computers", "Mobiles", "Fashion", "Home & Kitchen", "Books", "Sports" };
        foreach (var c in cats) db.Categories.Add(new Category { Id = CategoryId(c), Name = c, Slug = Slug.Of(c), Description = $"{c} products" });
        var brands = new[] { "Acme", "Zenith", "Nova", "Orbit", "Urban", "Pinnacle", "Aero", "Lumen" };
        var brandIds = brands.ToDictionary(b => b, b => Det("brand:" + b));
        foreach (var b in brands) db.Brands.Add(new Brand { Id = brandIds[b], Name = b, Slug = Slug.Of(b), Description = $"{b} brand" });

        (string Sku, string Name, string Cat, string Brand, decimal Price, int Stock)[] products =
        {
            ("EL-1001","Acme 4K Smart TV 43\"","Electronics","Acme",32999,40), ("EL-1002","Zenith Noise-Cancel Headphones","Electronics","Zenith",8999,120),
            ("EL-1003","Nova Bluetooth Speaker","Electronics","Nova",2499,200), ("EL-1004","Orbit Smart Watch","Electronics","Orbit",6999,75),
            ("EL-1005","Lumen LED Desk Lamp","Electronics","Lumen",1299,150), ("EL-1006","Aero Wireless Earbuds","Electronics","Aero",3499,90),
            ("CP-2001","Pinnacle Ultrabook 14","Computers","Pinnacle",74999,25), ("CP-2002","Acme Gaming Laptop 16","Computers","Acme",109999,12),
            ("CP-2003","Zenith Mechanical Keyboard","Computers","Zenith",4599,80), ("CP-2004","Nova Wireless Mouse","Computers","Nova",1299,220),
            ("CP-2005","Orbit 27\" Monitor","Computers","Orbit",15999,35), ("CP-2006","Aero 1TB Portable SSD","Computers","Aero",7499,60),
            ("MB-3001","Nova X1 5G Smartphone","Mobiles","Nova",24999,60), ("MB-3002","Zenith Z Pro Smartphone","Mobiles","Zenith",54999,30),
            ("MB-3003","Acme Fast Charger 65W","Mobiles","Acme",1999,300), ("MB-3004","Orbit Phone Case","Mobiles","Orbit",499,500),
            ("FS-4001","Urban Classic Denim Jacket","Fashion","Urban",3499,70), ("FS-4002","Urban Running Shoes","Fashion","Urban",4299,90),
            ("FS-4003","Aero Cotton T-Shirt (Pack of 3)","Fashion","Aero",1199,400), ("FS-4004","Pinnacle Leather Wallet","Fashion","Pinnacle",1599,150),
            ("HK-5001","Pinnacle Air Fryer 4L","Home & Kitchen","Pinnacle",5999,45), ("HK-5002","Lumen Smart Bulb (4 pack)","Home & Kitchen","Lumen",1899,180),
            ("HK-5003","Acme Mixer Grinder","Home & Kitchen","Acme",3799,55), ("HK-5004","Zenith Non-stick Cookware Set","Home & Kitchen","Zenith",2999,65),
            ("BK-6001","The Pragmatic Programmer","Books","Pinnacle",899,100), ("BK-6002","Clean Architecture","Books","Pinnacle",799,100),
            ("BK-6003","Designing Data-Intensive Applications","Books","Pinnacle",1299,80), ("BK-6004","Domain-Driven Design","Books","Pinnacle",1499,60),
            ("SP-7001","Aero Yoga Mat","Sports","Aero",999,200), ("SP-7002","Urban Cricket Bat","Sports","Urban",2499,40),
            ("SP-7003","Orbit Fitness Band","Sports","Orbit",1999,110), ("SP-7004","Nova Dumbbell Set 20kg","Sports","Nova",3299,30),
            ("SP-7005","Zenith Football Size 5","Sports","Zenith",799,140), ("SP-7006","Acme Badminton Racket","Sports","Acme",1599,85),
        };
        foreach (var p in products)
        {
            var e = new Product
            {
                Id = ProductId(p.Sku), Sku = p.Sku, Name = p.Name, Slug = Slug.Of(p.Name), Description = $"{p.Name} - quality product from {p.Brand}.", Price = p.Price,
                CompareAtPrice = Math.Round(p.Price * 1.15m, 0), CategoryId = CategoryId(p.Cat), BrandId = brandIds[p.Brand], WeightKg = p.Cat == "Books" ? 0.4m : 1.2m,
                Dimensions = new Dimensions { LengthCm = 30, WidthCm = 20, HeightCm = 10 },
                Detail = new ProductDetail { SpecsJson = "{\"warrantyMonths\":12}", LongDescription = $"{p.Name}. Long description for the product page." }
            };
            e.Tags.Add(await TagAsync(db, p.Cat.ToLowerInvariant())); e.Tags.Add(await TagAsync(db, p.Brand.ToLowerInvariant()));
            db.Products.Add(e);
            db.Entry(e).Property("CreatedBy").CurrentValue = "seed";
            db.Enqueue(new ProductCreated(e.Id, e.Sku, e.Name, e.Price, p.Stock, 10), MessageRoute.Kafka(Topics.ProductEvents, e.Id.ToString()));
        }
        db.Coupons.AddRange(
            new PercentageCoupon { Code = "WELCOME10", Description = "10% off (max 500)", Percent = 10, MaxDiscount = 500, MinOrderAmount = 500 },
            new FixedAmountCoupon { Code = "FLAT200", Description = "Flat 200 off on orders above 1000", Amount = 200, MinOrderAmount = 1000 },
            new TieredCoupon { Code = "BIGSPEND", Description = "Spend more, save more", Tiers = "5000:300,20000:2000,50000:6000", MinOrderAmount = 5000 },
            new BogoCoupon { Code = "BOGO", Description = "Buy one get one free (identical items)", MinOrderAmount = 0 });
        await db.SaveChangesAsync();
    }

    private static readonly Dictionary<string, Tag> TagCache = new();
    private static Task<Tag> TagAsync(CatalogDb db, string name)
    {
        if (!TagCache.TryGetValue(name, out var t)) { t = new Tag { Name = name }; TagCache[name] = t; }
        return Task.FromResult(t);
    }
}
