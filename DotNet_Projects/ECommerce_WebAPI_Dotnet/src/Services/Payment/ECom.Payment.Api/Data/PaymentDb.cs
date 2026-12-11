using ECom.Common.Persistence;
using ECom.Messaging;
using ECom.Payment.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Payment.Api.Data;

public class PaymentDb(DbContextOptions<PaymentDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<PaymentRecord> Payments => Set<PaymentRecord>();
    public DbSet<RefundRecord> Refunds => Set<RefundRecord>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<PaymentRecord>(e =>
        {
            e.HasIndex(x => x.OrderId).IsUnique(); e.Ignore(x => x.OwnerUserId);
            e.Property(x => x.Amount).HasPrecision(12, 2); e.Property(x => x.RefundedAmount).HasPrecision(12, 2);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(24);
            e.HasMany(x => x.Refunds).WithOne().HasForeignKey(r => r.PaymentId);
        });
        b.Entity<RefundRecord>(e => e.Property(x => x.Amount).HasPrecision(12, 2));
        b.ApplyEntityConventions();
    }
}

public class PaymentDbFactory : IDesignTimeDbContextFactory<PaymentDb>
{
    public PaymentDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<PaymentDb>().UseMySql("Server=127.0.0.1;Database=ecom_payment;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
