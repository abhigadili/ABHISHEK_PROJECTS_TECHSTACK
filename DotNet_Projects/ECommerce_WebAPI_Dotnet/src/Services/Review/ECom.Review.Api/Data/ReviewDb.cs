using ECom.Common.Persistence;
using ECom.Messaging;
using ECom.Review.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ECom.Review.Api.Data;

public class ReviewDb(DbContextOptions<ReviewDb> options) : DbContext(options), IOutboxDbContext
{
    public DbSet<ProductReview> Reviews => Set<ProductReview>();
    public DbSet<HelpfulVote> Votes => Set<HelpfulVote>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<InboxMessage> InboxMessages => Set<InboxMessage>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ConfigureMessaging();
        b.Entity<ProductReview>(e => { e.HasIndex(x => new { x.ProductId, x.UserId }).IsUnique(); e.HasIndex(x => new { x.ProductId, x.CreatedAt }); });
        b.Entity<HelpfulVote>(e => e.HasIndex(x => new { x.ReviewId, x.UserId }).IsUnique());
        b.ApplyEntityConventions();
    }
}

public class ReviewDbFactory : IDesignTimeDbContextFactory<ReviewDb>
{
    public ReviewDb CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<ReviewDb>().UseMySql("Server=127.0.0.1;Database=ecom_review;User ID=x;Password=x", new MySqlServerVersion(new Version(8, 0, 36))).Options);
}
