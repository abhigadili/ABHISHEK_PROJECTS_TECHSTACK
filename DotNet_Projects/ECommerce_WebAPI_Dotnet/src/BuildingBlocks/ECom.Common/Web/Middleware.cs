using System.Diagnostics;
using ECom.Common.Results;
using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Polly.CircuitBreaker;
using Polly.Timeout;

namespace ECom.Common.Web;

/// <summary>Custom middleware #1: reads/creates X-Correlation-Id, exposes it to logs, responses and outgoing messages.</summary>
public class CorrelationIdMiddleware(RequestDelegate next, ILogger<CorrelationIdMiddleware> log)
{
    public async Task Invoke(HttpContext ctx)
    {
        var id = ctx.Request.Headers[CorrelationContext.Header].FirstOrDefault() ?? Guid.NewGuid().ToString("N");
        CorrelationContext.Current = id;
        ctx.Response.Headers[CorrelationContext.Header] = id;
        using (log.BeginScope(new Dictionary<string, object> { ["CorrelationId"] = id }))
            await next(ctx);
    }
}

/// <summary>Pushes the authenticated user id / roles into the log context so every later log line is attributable (never the token).</summary>
public class UserLogContextMiddleware(RequestDelegate next)
{
    public Task Invoke(HttpContext ctx)
    {
        var uid = ctx.User.FindFirst("sub")?.Value; if (uid is null) return next(ctx);
        using (Serilog.Context.LogContext.PushProperty("UserId", uid))
        using (Serilog.Context.LogContext.PushProperty("UserRoles", string.Join(',', ctx.User.FindAll("role").Select(r => r.Value))))
            return next(ctx);
    }
}

/// <summary>Custom middleware #2: one structured line per request with timing.</summary>
public class RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> log)
{
    public async Task Invoke(HttpContext ctx)
    {
        var sw = Stopwatch.StartNew();
        try { await next(ctx); }
        finally
        {
            sw.Stop();
            if (!ctx.Request.Path.StartsWithSegments("/health"))
            {
                var status = ctx.Response.StatusCode; var level = status >= 500 ? LogLevel.Error : status >= 400 ? LogLevel.Warning : LogLevel.Information;
                log.Log(level, "{EventCategory:l}/{EventAction:l} {EventOutcome:l}: HTTP {Method} {Path} -> {Status} in {Elapsed} ms", "http", "request", status >= 500 ? "failure" : "success", ctx.Request.Method, ctx.Request.Path.Value, status, sw.ElapsedMilliseconds);
            }
        }
    }
}

/// <summary>IExceptionHandler (ASP.NET Core 8): central mapping of exceptions to RFC 7807 ProblemDetails.</summary>
public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            ValidationException => (400, "Validation failed"),
            BadHttpRequestException => (400, "Bad request"),
            BusinessRuleException => (422, "Business rule violated"),
            NotFoundException => (404, "Resource not found"),
            ForbiddenException => (403, "Forbidden"),
            ConflictException => (409, "Conflict"),
            DbUpdateConcurrencyException => (409, "Concurrency conflict - the resource was modified by someone else"),
            BrokenCircuitException => (503, "Downstream service unavailable (circuit breaker open)"),
            TimeoutRejectedException => (504, "Downstream service timed out"),
            HttpRequestException => (502, "Downstream service call failed"),
            OperationCanceledException => (499, "Request cancelled"),
            _ => (500, "An unexpected error occurred")
        };
        if (status >= 500) log.LogError(ex, "{EventCategory:l}/{EventAction:l} {EventOutcome:l}: Unhandled exception {Status} {ExceptionType} on {Method} {Path}", "exception", "unhandled", "failure", status, ex.GetType().Name, ctx.Request.Method, ctx.Request.Path.Value);
        else log.LogWarning("{EventCategory:l}/{EventAction:l} {EventOutcome:l}: Handled {ExceptionType}: {Msg} ({Status})", "exception", "handled", "failure", ex.GetType().Name, ex.Message, status);

        var pd = new ProblemDetails { Status = status, Title = title, Detail = status == 500 ? null : ex.Message, Instance = ctx.Request.Path };
        pd.Extensions["correlationId"] = CorrelationContext.Current;
        if (ex is ValidationException ve)
            pd.Extensions["errors"] = ve.Errors.GroupBy(e => e.PropertyName).ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());
        ctx.Response.StatusCode = status;
        await ctx.Response.WriteAsJsonAsync(pd, ct);
        return true;
    }
}
