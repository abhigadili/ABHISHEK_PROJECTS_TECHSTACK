using System.Text.Json;
using ECom.Cart.Api.Data;
using ECom.Cart.Api.Domain;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

namespace ECom.Cart.Api.Application;

public interface ICartStore
{
    Task<CartDocument> GetAsync(Guid userId, CancellationToken ct);
    Task SaveAsync(CartDocument cart, CancellationToken ct);
    Task ClearAsync(Guid userId, CancellationToken ct);
}

/// <summary>Redis first (fast, TTL 7 days); every write also snapshots to MySQL so a Redis flush/outage never loses a cart.</summary>
public class RedisCartStore(IConnectionMultiplexer redis, CartDb db, ILogger<RedisCartStore> log) : ICartStore
{
    private static string Key(Guid u) => $"cart:{u}";
    private static readonly TimeSpan Ttl = TimeSpan.FromDays(7);

    public async Task<CartDocument> GetAsync(Guid userId, CancellationToken ct)
    {
        try
        {
            var v = await redis.GetDatabase().StringGetAsync(Key(userId));
            if (v.HasValue) return JsonSerializer.Deserialize<CartDocument>((string)v!)!;
        }
        catch (Exception ex) { log.LogWarning("Redis read failed, falling back to MySQL snapshot: {Msg}", ex.Message); }

        var snap = await db.CartSnapshots.AsNoTracking().FirstOrDefaultAsync(s => s.UserId == userId, ct);
        var cart = snap is null ? new CartDocument { UserId = userId } : JsonSerializer.Deserialize<CartDocument>(snap.Json)!;
        if (snap is not null) try { await redis.GetDatabase().StringSetAsync(Key(userId), snap.Json, Ttl); } catch { /* re-warm best effort */ }
        return cart;
    }

    public async Task SaveAsync(CartDocument cart, CancellationToken ct)
    {
        cart.UpdatedAt = DateTime.UtcNow;
        var json = JsonSerializer.Serialize(cart);
        try { await redis.GetDatabase().StringSetAsync(Key(cart.UserId), json, Ttl); }
        catch (Exception ex) { log.LogWarning("Redis write failed (snapshot still saved): {Msg}", ex.Message); }
        // IgnoreQueryFilters: a soft-deleted snapshot still occupies the unique UserId index, so revive it instead of inserting
        var snap = await db.CartSnapshots.IgnoreQueryFilters().FirstOrDefaultAsync(s => s.UserId == cart.UserId, ct);
        if (snap is not null) snap.IsDeleted = false;
        if (snap is null) db.CartSnapshots.Add(new CartSnapshot { UserId = cart.UserId, Json = json }); else snap.Json = json;
        await db.SaveChangesAsync(ct);
    }

    public async Task ClearAsync(Guid userId, CancellationToken ct)
    {
        try { await redis.GetDatabase().KeyDeleteAsync(Key(userId)); } catch (Exception ex) { log.LogWarning("Redis delete failed: {Msg}", ex.Message); }
        await db.CartSnapshots.Where(s => s.UserId == userId).ExecuteDeleteAsync(ct);   // a snapshot is disposable state: hard delete
    }
}
