using ECom.Common.Persistence;
using ECom.Messaging;
using ECom.Order.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Order.Api.Data;

public class OrderDb(DbContextOptions<OrderDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<Domain.Order> Orders => Set<Domain.Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderSaga> Sagas => Set<OrderSaga>();
    public DbSet<ReturnRequest> Returns => Set<ReturnRequest>();
    public DbSet<ReturnItem> ReturnItems => Set<ReturnItem>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<Domain.Order>(e =>
        {
            e.HasIndex(x => x.OrderNumber).IsUnique(); e.HasIndex(x => new { x.UserId, x.CreatedAt }); e.HasIndex(x => x.Status);
            e.Ignore(x => x.OwnerUserId); e.Ignore(x => x.TotalQuantity);
            foreach (var p in new[] { nameof(Domain.Order.Subtotal), nameof(Domain.Order.Discount), nameof(Domain.Order.ShippingCost), nameof(Domain.Order.Total) }) e.Property(p).HasPrecision(12, 2);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(24);
            e.OwnsOne(x => x.ShippingAddress);
            e.HasMany(x => x.Items).WithOne().HasForeignKey(i => i.OrderId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<OrderItem>(e => { e.Property(x => x.UnitPrice).HasPrecision(12, 2); e.Ignore(x => x.LineTotal); e.HasIndex(x => x.ProductId); });
        b.Entity<OrderSaga>(e => { e.HasIndex(x => x.OrderId).IsUnique(); e.HasIndex(x => new { x.State, x.LastUpdatedAt }); e.Property(x => x.State).HasConversion<string>().HasMaxLength(30); });
        b.Entity<ReturnRequest>(e =>
        {
            e.Ignore(x => x.OwnerUserId); e.Property(x => x.RefundAmount).HasPrecision(12, 2);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.HasMany(x => x.Items).WithOne().HasForeignKey(i => i.ReturnRequestId);
            e.HasIndex(x => x.OrderId);
        });
        b.ApplyEntityConventions();
    }
}

public class OrderDbFactory : IDesignTimeDbContextFactory<OrderDb>
{
    public OrderDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<OrderDb>().UseMySql("Server=127.0.0.1;Database=ecom_order;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
