using Dapper;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Review.Api.Application;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Review.Api.Endpoints;

/// <summary>ASP.NET Core Minimal APIs (this service deliberately uses them instead of controllers). Route group + endpoint filters + TypedResults.</summary>
public static class ReviewEndpoints
{
    public static void MapReviewEndpoints(this WebApplication app)
    {
        var g = app.MapGroup("/api/v1/reviews").WithTags("Reviews");

        g.MapGet("/product/{productId:guid}", async (Guid productId, IDbConnectionFactory conns, int page = 1, int pageSize = 10, string sort = "newest") =>
        {
            page = Math.Max(1, page); pageSize = Math.Clamp(pageSize, 1, 50);
            var order = sort switch { "helpful" => "HelpfulCount DESC, CreatedAt DESC", "highest" => "Rating DESC, CreatedAt DESC", "lowest" => "Rating ASC, CreatedAt DESC", _ => "CreatedAt DESC" };
            using var c = await conns.OpenAsync();
            var items = await c.QueryAsync($"SELECT Id, UserName, Rating, Title, Comment, IsVerifiedPurchase, HelpfulCount, CreatedAt FROM Reviews WHERE ProductId = @productId AND IsDeleted = 0 AND IsHidden = 0 ORDER BY {order} LIMIT @pageSize OFFSET @skip", new { productId, pageSize, skip = (page - 1) * pageSize });
            var total = await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Reviews WHERE ProductId = @productId AND IsDeleted = 0 AND IsHidden = 0", new { productId });
            return TypedResults.Ok(new { items = items.ToCamel(), page, pageSize, total });
        }).AllowAnonymous().WithSummary("Reviews of a product (Dapper, paged/sorted)");

        g.MapGet("/product/{productId:guid}/summary", async (Guid productId, IDbConnectionFactory conns) =>
        {
            using var c = await conns.OpenAsync();
            var rows = (await c.QueryAsync<(int Rating, int Count)>("SELECT Rating, COUNT(*) AS Count FROM Reviews WHERE ProductId = @productId AND IsDeleted = 0 AND IsHidden = 0 GROUP BY Rating", new { productId })).ToDictionary(x => x.Rating, x => x.Count);
            var total = rows.Values.Sum();
            var avg = total == 0 ? 0 : Math.Round(rows.Sum(kv => kv.Key * (double)kv.Value) / total, 2);
            return TypedResults.Ok(new { productId, average = avg, count = total, distribution = Enumerable.Range(1, 5).ToDictionary(i => i, i => rows.GetValueOrDefault(i)) });
        }).AllowAnonymous();

        g.MapPost("/product/{productId:guid}", async (Guid productId, ReviewBody body, ReviewService svc, CancellationToken ct) =>
        {
            var r = await svc.CreateAsync(productId, body, ct);
            return TypedResults.Created($"/api/v1/reviews/{r.Id}", new { r.Id, r.ProductId, r.Rating, r.Title, r.Comment, r.IsVerifiedPurchase });
        }).RequireAuthorization().WithSummary("Create a review (verified purchase required)")
          .AddEndpointFilter(async (ctx, next) =>              // endpoint filter: validate the body
          {
              var b = ctx.Arguments.OfType<ReviewBody>().First();
              return b.Rating is < 1 or > 5 ? Results.ValidationProblem(new Dictionary<string, string[]> { ["rating"] = new[] { "Rating must be 1-5" } }) : await next(ctx);
          });

        g.MapPut("/{id:guid}", async (Guid id, ReviewBody body, ReviewService svc, CancellationToken ct) =>
        { var r = await svc.UpdateAsync(id, body, ct); return TypedResults.Ok(new { r.Id, r.Rating, r.Title, r.Comment }); }).RequireAuthorization();

        g.MapDelete("/{id:guid}", async (Guid id, ReviewService svc, CancellationToken ct) => { await svc.DeleteAsync(id, ct); return TypedResults.NoContent(); }).RequireAuthorization();

        g.MapPost("/{id:guid}/helpful", async (Guid id, ReviewService svc, CancellationToken ct) => TypedResults.Ok(new { helpfulCount = await svc.VoteAsync(id, ct) })).RequireAuthorization();

        g.MapPost("/{id:guid}/moderate", async (Guid id, [FromQuery] bool hide, ReviewService svc, CancellationToken ct) => { await svc.ModerateAsync(id, hide, ct); return TypedResults.NoContent(); })
          .RequireAuthorization(Policies.Staff);

        g.MapGet("/mine", async (ICurrentUser me, IDbConnectionFactory conns) =>
        {
            using var c = await conns.OpenAsync();
            return TypedResults.Ok((await c.QueryAsync("SELECT Id, ProductId, Rating, Title, Comment, IsVerifiedPurchase, IsHidden, HelpfulCount, CreatedAt FROM Reviews WHERE UserId = @u AND IsDeleted = 0 ORDER BY CreatedAt DESC", new { u = me.UserId })).ToCamel());
        }).RequireAuthorization();

        g.MapGet("/stats", async (IDbConnectionFactory conns) =>
        {
            using var c = await conns.OpenAsync();
            return TypedResults.Ok(new { totalReviews = await c.ExecuteScalarAsync<long>("SELECT COUNT(*) FROM Reviews WHERE IsDeleted = 0"), averageRating = Math.Round(await c.ExecuteScalarAsync<double?>("SELECT AVG(Rating) FROM Reviews WHERE IsDeleted = 0 AND IsHidden = 0") ?? 0, 2) });
        }).RequireAuthorization(Policies.StaffOrService);
    }
}
