using System.ComponentModel.DataAnnotations;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Review.Api.Data;
using ECom.Review.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Review.Api.Application;

public record ReviewBody([Range(1, 5)] int Rating, [MaxLength(150)] string? Title, [MaxLength(2000)] string? Comment);

public interface IOrderClient { Task<bool> HasPurchasedAsync(Guid userId, Guid productId, CancellationToken ct); }

/// <summary>Calls Order Service's internal endpoint with an OAuth2 client-credentials token (client 'review-service').</summary>
public class OrderClient(HttpClient http) : IOrderClient
{
    private record Result(bool Purchased);
    public async Task<bool> HasPurchasedAsync(Guid userId, Guid productId, CancellationToken ct)
    {
        using var r = await http.GetAsync($"/api/v1/internal/orders/verify-purchase?userId={userId}&productId={productId}", ct);
        r.EnsureSuccessStatusCode();
        return (await r.Content.ReadFromJsonAsync<Result>(new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web), ct))?.Purchased == true;
    }
}

public class ReviewService(ReviewDb db, IOrderClient orders, ICurrentUser me, IConfiguration cfg)
{
    public async Task<ProductReview> CreateAsync(Guid productId, ReviewBody b, CancellationToken ct)
    {
        if (await db.Reviews.AnyAsync(r => r.ProductId == productId && r.UserId == me.UserId, ct)) throw new ConflictException("You have already reviewed this product.");
        var verified = await orders.HasPurchasedAsync(me.UserId, productId, ct);
        if (!verified && cfg.GetValue("Reviews:RequireVerifiedPurchase", true)) throw new BusinessRuleException("Only customers who received this product can review it.");
        var r = new ProductReview { ProductId = productId, UserId = me.UserId, UserName = me.UserName ?? "customer", Rating = b.Rating, Title = b.Title, Comment = b.Comment, IsVerifiedPurchase = verified };
        db.Reviews.Add(r);
        await PublishAggregateAsync(productId, r, null, ct);
        db.Enqueue(new ReviewCreated(r.Id, productId, me.UserId, b.Rating), MessageRoute.Kafka(Topics.ReviewEvents, productId.ToString()));
        await db.SaveChangesAsync(ct);
        return r;
    }

    public async Task<ProductReview> UpdateAsync(Guid id, ReviewBody b, CancellationToken ct)
    {
        var r = await db.Reviews.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException("Review");
        if (r.UserId != me.UserId) throw new ForbiddenException("You can only edit your own review.");
        r.Rating = b.Rating; r.Title = b.Title; r.Comment = b.Comment;
        await PublishAggregateAsync(r.ProductId, r, r.Id, ct);
        await db.SaveChangesAsync(ct);
        return r;
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct)
    {
        var r = await db.Reviews.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException("Review");
        if (r.UserId != me.UserId && !me.IsStaff) throw new ForbiddenException("You can only delete your own review.");
        db.Reviews.Remove(r);
        await PublishAggregateAsync(r.ProductId, null, r.Id, ct);
        await db.SaveChangesAsync(ct);
    }

    public async Task ModerateAsync(Guid id, bool hide, CancellationToken ct)
    {
        var r = await db.Reviews.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException("Review");
        r.IsHidden = hide;
        await PublishAggregateAsync(r.ProductId, hide ? null : r, r.Id, ct);
        await db.SaveChangesAsync(ct);
    }

    public async Task<int> VoteAsync(Guid id, CancellationToken ct)
    {
        var r = await db.Reviews.FirstOrDefaultAsync(x => x.Id == id, ct) ?? throw new NotFoundException("Review");
        if (r.UserId == me.UserId) throw new BusinessRuleException("You cannot vote for your own review.");
        if (await db.Votes.AnyAsync(v => v.ReviewId == id && v.UserId == me.UserId, ct)) throw new ConflictException("Already voted.");
        db.Votes.Add(new HelpfulVote { ReviewId = id, UserId = me.UserId }); r.HelpfulCount++;
        await db.SaveChangesAsync(ct);
        return r.HelpfulCount;
    }

    /// <summary>Recomputes the product's rating aggregate (LINQ GroupBy/Average) including the pending change, and emits ProductRatingChanged via the outbox.</summary>
    private async Task PublishAggregateAsync(Guid productId, ProductReview? include, Guid? excludeId, CancellationToken ct)
    {
        var others = await db.Reviews.AsNoTracking().Where(r => r.ProductId == productId && !r.IsHidden && r.Id != (excludeId ?? Guid.Empty) && (include == null || r.Id != include.Id)).Select(r => r.Rating).ToListAsync(ct);
        if (include is { IsHidden: false }) others.Add(include.Rating);
        var avg = others.Count == 0 ? 0 : others.Average();
        db.Enqueue(new ProductRatingChanged(productId, Math.Round(avg, 2), others.Count), MessageRoute.Kafka(Topics.ReviewEvents, productId.ToString()));
    }
}
