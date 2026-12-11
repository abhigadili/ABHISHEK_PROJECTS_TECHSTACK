using ECom.Common.Persistence;
using ECom.Inventory.Api.Domain;
using ECom.Messaging;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Inventory.Api.Data;

public class InventoryDb(DbContextOptions<InventoryDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<StockItem> StockItems => Set<StockItem>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<ReservationLine> ReservationLines => Set<ReservationLine>();
    public DbSet<StockMovement> StockMovements => Set<StockMovement>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<StockItem>(e => { e.HasIndex(x => x.ProductId).IsUnique(); e.Ignore(x => x.Available); e.Ignore(x => x.IsLow); e.Property(x => x.Sku).HasMaxLength(40); });
        b.Entity<Reservation>(e =>
        {
            e.HasIndex(x => x.OrderId).IsUnique();                                      // idempotent reserve per order
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);         // value converter
            e.HasMany(x => x.Lines).WithOne().HasForeignKey(l => l.ReservationId);
        });
        b.Entity<StockMovement>(e => e.HasIndex(x => new { x.ProductId, x.CreatedAt }));
        b.ApplyEntityConventions();
    }
}

public class InventoryDbFactory : IDesignTimeDbContextFactory<InventoryDb>
{
    public InventoryDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<InventoryDb>().UseMySql("Server=127.0.0.1;Database=ecom_inventory;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
