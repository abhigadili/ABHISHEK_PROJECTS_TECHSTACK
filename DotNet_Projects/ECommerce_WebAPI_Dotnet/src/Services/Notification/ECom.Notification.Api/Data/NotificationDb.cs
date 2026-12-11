using ECom.Common.Persistence;
using ECom.Messaging;
using ECom.Notification.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Notification.Api.Data;

public class NotificationDb(DbContextOptions<NotificationDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<NotificationRecord> Notifications => Set<NotificationRecord>();
    public DbSet<UserContact> Contacts => Set<UserContact>();
    public DbSet<AuditLogEntry> AuditLog => Set<AuditLogEntry>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<NotificationRecord>(e => { e.HasIndex(x => new { x.UserId, x.CreatedAt }); e.HasIndex(x => x.Type); });
        b.Entity<UserContact>(e => e.HasIndex(x => x.UserId).IsUnique());
        b.ApplyEntityConventions();
    }
}

public class NotificationDbFactory : IDesignTimeDbContextFactory<NotificationDb>
{
    public NotificationDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<NotificationDb>().UseMySql("Server=127.0.0.1;Database=ecom_notification;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
