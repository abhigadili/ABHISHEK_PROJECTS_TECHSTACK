using System.Threading.RateLimiting;
using ECom.Common.Http;
using ECom.Common.Web;
using ECom.Gateway.Api;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Gateway", typeof(Program).Assembly, controllers: false);

// ---------- API Gateway (YARP) ----------
builder.Services.AddReverseProxy().LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));
builder.Services.AddAuthorizationBuilder()                                              // YARP "AuthorizationPolicy" names
    .AddPolicy("authenticated", p => p.RequireAuthenticatedUser());   // "anonymous" is a reserved YARP policy name
builder.Services.AddRateLimiter(o => { o.AddPolicy("client-logs", ctx => RateLimitPartition.GetFixedWindowLimiter(ctx.Connection.RemoteIpAddress?.ToString() ?? "anon", _ => new FixedWindowRateLimiterOptions { PermitLimit = builder.Configuration.GetValue("RateLimit:ClientLogsPermitLimit", 120), Window = TimeSpan.FromMinutes(1) })); o.AddPolicy("auth", ctx => RateLimitPartition.GetFixedWindowLimiter(     // stricter limit on login/registration (per IP)
    ctx.Connection.RemoteIpAddress?.ToString() ?? "anon", _ => new FixedWindowRateLimiterOptions { PermitLimit = builder.Configuration.GetValue("RateLimit:AuthPermitLimit", 20), Window = TimeSpan.FromMinutes(1) })); });

// ---------- request aggregation: typed downstream clients with timeout + retry + circuit breaker ----------
builder.Services.AddTransient<CorrelationHandler>(); builder.Services.AddTransient<ForwardUserTokenHandler>();
foreach (var (name, url) in builder.Configuration.GetSection("Downstream").AsEnumerable(true).Where(kv => kv.Value is not null))
    builder.Services.AddHttpClient("ds-" + name, c => c.BaseAddress = new Uri(url!)).AddHttpMessageHandler<CorrelationHandler>().AddHttpMessageHandler<ForwardUserTokenHandler>().AddEComResilience();
builder.Services.AddSingleton<Aggregator>();

var app = builder.Build();
app.UseExceptionHandler();
app.UseMiddleware<CorrelationIdMiddleware>();
app.Use((ctx, next) => { ctx.Request.Headers[CorrelationContext.Header] = CorrelationContext.Current; return next(); });   // propagate to downstream
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseResponseCompression();
app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseMiddleware<UserLogContextMiddleware>();
app.UseMiddleware<RevokedTokenMiddleware>();                                            // Redis blacklist written by POST /auth/logout
app.UseAuthorization();

app.UseSwagger();
app.UseSwaggerUI(c =>                                                                    // one Swagger UI for the whole platform
{
    c.RoutePrefix = "swagger";
    foreach (var s in app.Configuration.GetSection("Downstream").GetChildren()) c.SwaggerEndpoint($"/docs/{s.Key}/swagger.json", $"{char.ToUpper(s.Key[0])}{s.Key[1..]} service");
});
app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();
app.MapHealthChecks("/health");
app.MapGet("/api/v1/gateway/info", () => new { name = "ECom API Gateway", engine = "YARP", routes = app.Configuration.GetSection("ReverseProxy:Routes").GetChildren().Count() }).AllowAnonymous();

// ---------- aggregation endpoints ----------
app.MapPost("/api/v1/client-logs", ClientLogs.Handle).AllowAnonymous().RequireRateLimiting("client-logs");   // front-end error/event intake (written to the structured log as Service="web-ui")
app.MapGet("/api/v1/admin/dashboard", (Aggregator a, CancellationToken ct) => a.DashboardAsync(ct)).RequireAuthorization(ECom.Common.Security.Policies.Staff);
app.MapGet("/api/v1/aggregate/orders/{id:guid}", (Guid id, Aggregator a, CancellationToken ct) => a.OrderBundleAsync(id, ct)).RequireAuthorization();

app.MapReverseProxy();
app.Run();

public partial class Program { }
