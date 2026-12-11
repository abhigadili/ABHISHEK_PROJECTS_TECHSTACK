using ECom.Cart.Api.Domain;
using ECom.Common.Persistence;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Cart.Api.Data;

public class CartDb(DbContextOptions<CartDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<CartSnapshot> CartSnapshots => Set<CartSnapshot>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<CartSnapshot>(e => { e.HasIndex(x => x.UserId).IsUnique(); e.Property(x => x.Json).HasColumnType("longtext"); });
        b.ApplyEntityConventions();
    }
}

public class CartDbFactory : IDesignTimeDbContextFactory<CartDb>
{
    public CartDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<CartDb>().UseMySql("Server=127.0.0.1;Database=ecom_cart;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
