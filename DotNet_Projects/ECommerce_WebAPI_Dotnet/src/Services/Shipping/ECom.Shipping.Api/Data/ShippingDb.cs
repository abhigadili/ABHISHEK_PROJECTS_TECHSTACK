using ECom.Common.Persistence;
using ECom.Messaging;
using ECom.Shipping.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Shipping.Api.Data;

public class ShippingDb(DbContextOptions<ShippingDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<Shipment> Shipments => Set<Shipment>();
    public DbSet<ShipmentEvent> ShipmentEvents => Set<ShipmentEvent>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<Shipment>(e =>
        {
            e.HasIndex(x => x.OrderId).IsUnique(); e.HasIndex(x => x.TrackingNumber).IsUnique(); e.Ignore(x => x.OwnerUserId);
            e.Property(x => x.Cost).HasPrecision(10, 2);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.OwnsOne(x => x.Address);
            e.HasMany(x => x.Events).WithOne().HasForeignKey(v => v.ShipmentId);
        });
        b.Entity<ShipmentEvent>(e => e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20));
        b.ApplyEntityConventions();
    }
}

public class ShippingDbFactory : IDesignTimeDbContextFactory<ShippingDb>
{
    public ShippingDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<ShippingDb>().UseMySql("Server=127.0.0.1;Database=ecom_shipping;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
