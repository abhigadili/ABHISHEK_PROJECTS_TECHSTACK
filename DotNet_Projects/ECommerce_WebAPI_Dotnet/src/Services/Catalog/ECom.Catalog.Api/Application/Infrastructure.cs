using ECom.Common.Caching;
using Microsoft.Extensions.Caching.Memory;
using StackExchange.Redis;

namespace ECom.Catalog.Api.Application;

public static class CacheKeys
{
    public static string Product(Guid id) => $"catalog:product:{id}";
    public const string Categories = "catalog:categories";
    public const string Brands = "catalog:brands";
    public const string Channel = "ecom:catalog:invalidate";
}

/// <summary>Cache-aside invalidation: removes the key from L1+L2 and tells other instances (Redis pub/sub) to drop their L1 copy.</summary>
public class CacheInvalidator(ITwoLevelCache cache, IConnectionMultiplexer redis, ILogger<CacheInvalidator> log)
{
    public async Task InvalidateAsync(params string[] keys)
    {
        foreach (var k in keys)
        {
            await cache.RemoveAsync(k);
            try { await redis.GetSubscriber().PublishAsync(RedisChannel.Literal(CacheKeys.Channel), k); }
            catch (Exception ex) { log.LogWarning("Redis publish failed: {Msg}", ex.Message); }
        }
    }
}

public class CacheInvalidationSubscriber(IConnectionMultiplexer redis, IMemoryCache l1, ILogger<CacheInvalidationSubscriber> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        while (!stop.IsCancellationRequested)
        {
            try
            {
                await redis.GetSubscriber().SubscribeAsync(RedisChannel.Literal(CacheKeys.Channel), (_, key) => l1.Remove(key.ToString()));
                return;
            }
            catch (Exception ex) { log.LogWarning("Redis subscribe failed: {Msg}", ex.Message); await Task.Delay(5000, stop); }
        }
    }
}
