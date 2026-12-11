using StackExchange.Redis;

namespace ECom.Gateway.Api;

/// <summary>Rejects access tokens whose jti was blacklisted at logout (Redis key revoked:{jti}); fails open if Redis is down.</summary>
public class RevokedTokenMiddleware(RequestDelegate next, IConnectionMultiplexer redis, ILogger<RevokedTokenMiddleware> log)
{
    public async Task Invoke(HttpContext ctx)
    {
        if (ctx.User.Identity?.IsAuthenticated == true && ctx.User.FindFirst("jti")?.Value is { } jti)
        {
            try
            {
                if (await redis.GetDatabase().KeyExistsAsync("revoked:" + jti))
                {
                    ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await ctx.Response.WriteAsJsonAsync(new { title = "Token revoked", status = 401 });
                    return;
                }
            }
            catch (Exception ex) { log.LogWarning("Revocation check skipped (Redis unavailable): {Msg}", ex.Message); }
        }
        await next(ctx);
    }
}
