using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace ECom.Common.Caching;

/// <summary>L1 (IMemoryCache) -> L2 (Redis IDistributedCache) -> source. Cache-aside; degrades gracefully if Redis is down.</summary>
public interface ITwoLevelCache
{
    Task<T?> GetOrCreateAsync<T>(string key, Func<Task<T?>> factory, TimeSpan l1, TimeSpan l2, CancellationToken ct = default);
    Task RemoveAsync(string key, CancellationToken ct = default);
}

public class TwoLevelCache(IMemoryCache l1, IDistributedCache l2, ILogger<TwoLevelCache> log) : ITwoLevelCache
{
    public async Task<T?> GetOrCreateAsync<T>(string key, Func<Task<T?>> factory, TimeSpan l1Ttl, TimeSpan l2Ttl, CancellationToken ct = default)
    {
        if (l1.TryGetValue(key, out T? hit)) return hit;                       // L1 hit
        try
        {
            var bytes = await l2.GetAsync(key, ct);                               // L2 hit
            if (bytes is not null)
            {
                var v = JsonSerializer.Deserialize<T>(bytes);
                l1.Set(key, v, new MemoryCacheEntryOptions { AbsoluteExpirationRelativeToNow = l1Ttl, Size = 1 });
                return v;
            }
        }
        catch (Exception ex) { log.LogWarning(ex, "Redis read failed for {Key}; falling back to source", key); }

        var value = await factory();                                              // miss -> source
        if (value is null) return default;
        l1.Set(key, value, new MemoryCacheEntryOptions { AbsoluteExpirationRelativeToNow = l1Ttl, Size = 1 });
        try { await l2.SetAsync(key, JsonSerializer.SerializeToUtf8Bytes(value), new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = l2Ttl }, ct); }
        catch (Exception ex) { log.LogWarning(ex, "Redis write failed for {Key}", key); }
        return value;
    }

    public async Task RemoveAsync(string key, CancellationToken ct = default)
    {
        l1.Remove(key);
        try { await l2.RemoveAsync(key, ct); } catch (Exception ex) { log.LogWarning(ex, "Redis remove failed for {Key}", key); }
    }
}

/// <summary>Redis distributed lock (SET NX PX + token compare-and-delete). Used for inventory reservation.</summary>
public interface IRedisLock
{
    Task<IAsyncDisposable?> AcquireAsync(string resource, TimeSpan ttl, TimeSpan wait, CancellationToken ct = default);
}

public class RedisLock(IConnectionMultiplexer mux) : IRedisLock
{
    private const string Unlock = "if redis.call('get',KEYS[1]) == ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end";
    public async Task<IAsyncDisposable?> AcquireAsync(string resource, TimeSpan ttl, TimeSpan wait, CancellationToken ct = default)
    {
        var db = mux.GetDatabase();
        var key = "lock:" + resource; var token = Guid.NewGuid().ToString("N");
        var deadline = DateTime.UtcNow + wait;
        do
        {
            if (await db.StringSetAsync(key, token, ttl, When.NotExists)) return new Releaser(db, key, token);
            await Task.Delay(50, ct);
        } while (DateTime.UtcNow < deadline);
        return null;
    }
    private sealed class Releaser(IDatabase db, string key, string token) : IAsyncDisposable
    {
        public async ValueTask DisposeAsync() => await db.ScriptEvaluateAsync(Unlock, new RedisKey[] { key }, new RedisValue[] { token });
    }
}
