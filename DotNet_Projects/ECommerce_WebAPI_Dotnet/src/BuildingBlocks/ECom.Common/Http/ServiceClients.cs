using ECom.Common.Logging;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text.Json;
using ECom.Common.Web;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Http.Resilience;
using Microsoft.AspNetCore.Http;
using Polly;
using Polly.CircuitBreaker;

namespace ECom.Common.Http;

/// <summary>OAuth2 client-credentials token for service-to-service calls (cached in IMemoryCache until it expires).</summary>
public class ServiceTokenHandler(IHttpClientFactory factory, IMemoryCache cache, IConfiguration cfg) : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage req, CancellationToken ct)
    {
        var token = await cache.GetOrCreateAsync("svc-token:" + cfg["Auth:ClientId"], async e =>
        {
            var http = factory.CreateClient("token");
            var resp = await http.PostAsync(cfg["Auth:Authority"]!.TrimEnd('/') + "/connect/token", new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "client_credentials", ["client_id"] = cfg["Auth:ClientId"]!, ["client_secret"] = cfg["Auth:ClientSecret"]!, ["scope"] = "api"
            }), ct);
            resp.EnsureSuccessStatusCode();
            using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync(ct));
            var secs = doc.RootElement.GetProperty("expires_in").GetInt32();
            e.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(Math.Max(30, secs - 60));
            return doc.RootElement.GetProperty("access_token").GetString()!;
        });
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return await base.SendAsync(req, ct);
    }
}

/// <summary>Forwards the caller's bearer token + correlation id (user-context calls).</summary>
public class ForwardUserTokenHandler(IHttpContextAccessor accessor) : DelegatingHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage req, CancellationToken ct)
    {
        var auth = accessor.HttpContext?.Request.Headers.Authorization.FirstOrDefault();
        if (!string.IsNullOrEmpty(auth) && req.Headers.Authorization is null) req.Headers.TryAddWithoutValidation("Authorization", auth);
        return base.SendAsync(req, ct);
    }
}

public class CorrelationHandler : DelegatingHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage req, CancellationToken ct)
    {
        if (CorrelationContext.Current is { } id) req.Headers.TryAddWithoutValidation(CorrelationContext.Header, id);
        return base.SendAsync(req, ct);
    }
}

public static class HttpClientExtensions
{
    /// <summary>Typed client with the full resilience stack: timeout + retry (exp. backoff + jitter) + circuit breaker.</summary>
    public static IHttpClientBuilder AddServiceClient<TClient, TImpl>(this IServiceCollection s, IConfiguration cfg, string urlKey, bool serviceToken)
        where TClient : class where TImpl : class, TClient
    {
        s.AddTransient<CorrelationHandler>(); s.AddTransient<ForwardUserTokenHandler>(); s.AddTransient<ServiceTokenHandler>();
        var b = s.AddHttpClient<TClient, TImpl>(c => c.BaseAddress = new Uri(cfg[urlKey] ?? throw new InvalidOperationException($"Missing config {urlKey}")))
            .AddHttpMessageHandler<CorrelationHandler>();
        if (serviceToken) b.AddHttpMessageHandler<ServiceTokenHandler>(); else b.AddHttpMessageHandler<ForwardUserTokenHandler>();
        b.AddEComResilience();
        return b;
    }


    /// <summary>Timeout + retry (exponential backoff + jitter, idempotent calls only) + circuit breaker for an HttpClient.</summary>
    public static IHttpClientBuilder AddEComResilience(this IHttpClientBuilder b)
    {
        b.AddResilienceHandler("ecom-resilience", (pipeline, rctx) =>
        {
            var log = rctx.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("ecom.http-client");
            pipeline.AddTimeout(TimeSpan.FromSeconds(15));
            pipeline.AddRetry(new HttpRetryStrategyOptions
            {
                MaxRetryAttempts = 3, BackoffType = DelayBackoffType.Exponential, UseJitter = true, Delay = TimeSpan.FromMilliseconds(200),
                ShouldHandle = args => ValueTask.FromResult(
                    args.Outcome.Exception is HttpRequestException ||
                    (args.Outcome.Result is { } r && (int)r.StatusCode >= 500 && r.RequestMessage?.Method == HttpMethod.Get)),
                OnRetry = args => { log.EventFail("http-client", "retry", "Retry {Attempt} for {Method} {Uri}: {Reason}", args.Outcome.Exception, LogLevel.Warning, args.AttemptNumber + 1, args.Outcome.Result?.RequestMessage?.Method.Method, args.Outcome.Result?.RequestMessage?.RequestUri?.AbsolutePath, args.Outcome.Exception?.Message ?? ((int?)args.Outcome.Result?.StatusCode)?.ToString()); return default; }
            });
            pipeline.AddCircuitBreaker(new HttpCircuitBreakerStrategyOptions
            {
                FailureRatio = 0.5, MinimumThroughput = 4, SamplingDuration = TimeSpan.FromSeconds(30), BreakDuration = TimeSpan.FromSeconds(15),
                OnOpened = args => { log.EventFail("http-client", "breaker-open", "Circuit breaker OPEN for {BreakSeconds}s (downstream unhealthy)", null, LogLevel.Error, args.BreakDuration.TotalSeconds); return default; },
                OnHalfOpened = _ => { log.EventOk("http-client", "breaker-half-open", "Circuit breaker half-open: probing downstream"); return default; },
                OnClosed = _ => { log.EventOk("http-client", "breaker-closed", "Circuit breaker closed: downstream recovered"); return default; }
            });
        });
        return b;
    }

    public static async Task<T?> GetJsonAsync<T>(this HttpClient http, string url, CancellationToken ct = default)
    {
        using var resp = await http.GetAsync(url, ct);
        if (resp.StatusCode == System.Net.HttpStatusCode.NotFound) return default;
        resp.EnsureSuccessStatusCode();
        return await resp.Content.ReadFromJsonAsync<T>(new JsonSerializerOptions(JsonSerializerDefaults.Web), ct);
    }
}
