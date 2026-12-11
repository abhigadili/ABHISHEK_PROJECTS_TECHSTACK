using ECom.Common.Persistence;
using ECom.Customer.Api.Domain;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Customer.Api.Data;

public class CustomerDb(DbContextOptions<CustomerDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<CustomerProfile> Customers => Set<CustomerProfile>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<CustomerProfile>(e =>
        {
            e.HasIndex(x => x.UserId).IsUnique(); e.Ignore(x => x.OwnerUserId);
            e.HasMany(x => x.Addresses).WithOne().HasForeignKey(a => a.CustomerProfileId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(x => x.Wishlist).WithOne().HasForeignKey(w => w.CustomerProfileId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<WishlistItem>(e => { e.HasIndex(x => new { x.CustomerProfileId, x.ProductId }); e.Property(x => x.PriceAtAdd).HasPrecision(12, 2); });
        b.ApplyEntityConventions();
    }
}

public class CustomerDbFactory : IDesignTimeDbContextFactory<CustomerDb>
{
    public CustomerDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<CustomerDb>().UseMySql("Server=127.0.0.1;Database=ecom_customer;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
