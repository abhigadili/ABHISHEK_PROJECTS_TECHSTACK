using System.Diagnostics;
using ECom.Common.Caching;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.Logging;

namespace ECom.Common.Cqrs;

/// <summary>Marker for commands (write side - EF Core).</summary>
public interface ICommand<out T> : IRequest<T> { }
/// <summary>Marker for queries (read side - Dapper).</summary>
public interface IQuery<out T> : IRequest<T> { }
/// <summary>Queries that opt in to the L1/L2 caching pipeline behavior.</summary>
public interface ICacheableQuery { string CacheKey { get; } TimeSpan L1 { get; } TimeSpan L2 { get; } }

/// <summary>MediatR pipeline behavior #1: FluentValidation for every request that has validators.</summary>
public class ValidationBehavior<TReq, TRes>(IEnumerable<IValidator<TReq>> validators) : IPipelineBehavior<TReq, TRes> where TReq : notnull
{
    public async Task<TRes> Handle(TReq request, RequestHandlerDelegate<TRes> next, CancellationToken ct)
    {
        if (validators.Any())
        {
            var ctx = new ValidationContext<TReq>(request);
            var failures = (await Task.WhenAll(validators.Select(v => v.ValidateAsync(ctx, ct)))).SelectMany(r => r.Errors).Where(f => f is not null).ToList();
            if (failures.Count > 0) throw new ValidationException(failures);
        }
        return await next();
    }
}

/// <summary>MediatR pipeline behavior #2: timing/logging.</summary>
public class LoggingBehavior<TReq, TRes>(ILogger<LoggingBehavior<TReq, TRes>> log) : IPipelineBehavior<TReq, TRes> where TReq : notnull
{
    public async Task<TRes> Handle(TReq request, RequestHandlerDelegate<TRes> next, CancellationToken ct)
    {
        var sw = Stopwatch.StartNew();
        var res = await next();
        log.LogDebug("{Request} handled in {Ms} ms", typeof(TReq).Name, sw.ElapsedMilliseconds);
        return res;
    }
}

/// <summary>MediatR pipeline behavior #3: query caching (two-level cache) for ICacheableQuery.</summary>
public class CachingBehavior<TReq, TRes>(ITwoLevelCache cache) : IPipelineBehavior<TReq, TRes> where TReq : notnull
{
    public async Task<TRes> Handle(TReq request, RequestHandlerDelegate<TRes> next, CancellationToken ct)
    {
        if (request is not ICacheableQuery q) return await next();
        var v = await cache.GetOrCreateAsync<TRes>(q.CacheKey, async () => await next(), q.L1, q.L2, ct);
        return v!;
    }
}
