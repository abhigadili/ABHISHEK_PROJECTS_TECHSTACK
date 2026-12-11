using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Asp.Versioning;
using ECom.Common.Caching;
using ECom.Common.Cqrs;
using ECom.Common.Security;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.OpenApi.Models;
using Serilog;
using StackExchange.Redis;

namespace ECom.Common.Web;

/// <summary>Everything every microservice shares: logging, JSON, versioning, swagger, JWT auth, caches, rate limit, health, CQRS pipeline.</summary>
public static class ServiceDefaults
{
    public const string Audience = "ecom-api";

    public static WebApplicationBuilder AddEComDefaults(this WebApplicationBuilder b, string serviceName, System.Reflection.Assembly serviceAssembly, bool controllers = true)
    {
        EnvFile.LoadNearest();
        b.Configuration.AddEnvironmentVariables();
        var cfg = b.Configuration; var s = b.Services;

        b.Host.UseSerilog((ctx, lc) => ECom.Common.Logging.EComLogging.Configure(lc, ctx.Configuration, serviceName));   // console + Elasticsearch (daily index), enrichers, masking

        // --- Web API: controllers, JSON, ProblemDetails, versioning ---
        if (controllers)
            s.AddControllers().AddJsonOptions(o =>
            {
                o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
                o.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
                o.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
            });
        s.AddProblemDetails();
        s.AddExceptionHandler<GlobalExceptionHandler>();
        s.AddApiVersioning(o => { o.DefaultApiVersion = new ApiVersion(1, 0); o.AssumeDefaultVersionWhenUnspecified = true; o.ReportApiVersions = true; o.ApiVersionReader = new UrlSegmentApiVersionReader(); })
         .AddMvc().AddApiExplorer(o => { o.GroupNameFormat = "'v'VVV"; o.SubstituteApiVersionInUrl = true; });

        // --- Swagger / OpenAPI with JWT ---
        s.AddEndpointsApiExplorer();
        s.AddSwaggerGen(c =>
        {
            c.SwaggerDoc("v1", new OpenApiInfo { Title = $"ECom {serviceName} Service", Version = "v1" });
            c.CustomSchemaIds(t => t.FullName!.Replace("+", "."));
            c.ResolveConflictingActions(a => a.First());
            c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT", Description = "Paste the access_token from POST /api/v1/auth/login" });
            c.AddSecurityRequirement(new OpenApiSecurityRequirement { [new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } }] = Array.Empty<string>() });
            var xml = Path.Combine(AppContext.BaseDirectory, serviceAssembly.GetName().Name + ".xml");
            if (File.Exists(xml)) c.IncludeXmlComments(xml, true);
        });

        // --- AuthN (JWT bearer validated via the Identity service's OIDC discovery/JWKS) + AuthZ policies ---
        s.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
        {
            o.Authority = cfg["Auth:Authority"]; o.RequireHttpsMetadata = false; o.MapInboundClaims = false;
            o.TokenValidationParameters = new() { ValidateAudience = true, ValidAudience = Audience, ValidateIssuer = true, NameClaimType = "name", RoleClaimType = "role", ClockSkew = TimeSpan.FromSeconds(30) };
        });
        s.AddAuthorization(o =>
        {
            o.AddPolicy(Policies.AdminOnly, p => p.RequireRole(Roles.Admin));
            o.AddPolicy(Policies.Staff, p => p.RequireRole(Roles.Admin, Roles.Manager));
            o.AddPolicy(Policies.CustomerOnly, p => p.RequireRole(Roles.Customer));
            o.AddPolicy(Policies.ServiceOnly, p => p.RequireRole(Roles.Service));
            o.AddPolicy(Policies.StaffOrService, p => p.RequireRole(Roles.Admin, Roles.Manager, Roles.Service));
        });
        s.AddSingleton<IAuthorizationHandler, OwnerOrStaffHandler>();
        s.AddHttpContextAccessor();
        s.AddScoped<ICurrentUser, CurrentUser>();

        // --- caching: IMemoryCache (L1) + Redis (L2) ---
        s.AddMemoryCache();
        var redisCfg = cfg["Redis:Configuration"] ?? "localhost:26379";
        s.AddStackExchangeRedisCache(o => { o.Configuration = redisCfg + ",abortConnect=false,connectTimeout=2000,syncTimeout=2000"; o.InstanceName = "ecom:"; });
        s.AddSingleton<IConnectionMultiplexer>(_ => ConnectionMultiplexer.Connect(redisCfg + ",abortConnect=false,connectTimeout=2000,syncTimeout=2000"));
        s.AddSingleton<ITwoLevelCache, TwoLevelCache>();
        s.AddSingleton<IRedisLock, RedisLock>();

        // --- CQRS pipeline ---
        s.AddMediatR(c => c.RegisterServicesFromAssembly(serviceAssembly));
        s.AddValidatorsFromAssembly(serviceAssembly);
        s.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        s.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
        s.AddTransient(typeof(IPipelineBehavior<,>), typeof(CachingBehavior<,>));

        // --- cross-cutting ---
        s.AddResponseCompression(o => { o.EnableForHttps = true; o.Providers.Add<GzipCompressionProvider>(); });
        s.AddResponseCaching();
        // CORS is configuration-driven: Cors:Origins (array), Cors:AllowCredentials, Cors:ExposedHeaders, Cors:MaxAgeSeconds. Same-origin proxies (UI) need none of it.
        s.AddCors(o => o.AddDefaultPolicy(p =>
        {
            var origins = cfg.GetSection("Cors:Origins").Get<string[]>() is { Length: > 0 } c ? c : new[] { "http://localhost:4200", "http://localhost:5173", "http://localhost:3000", "http://localhost:27000" };
            p.AllowAnyHeader().AllowAnyMethod().WithOrigins(origins)
             .WithExposedHeaders(cfg.GetSection("Cors:ExposedHeaders").Get<string[]>() is { Length: > 0 } x ? x : new[] { CorrelationContext.Header, "Location", "Retry-After" })
             .SetPreflightMaxAge(TimeSpan.FromSeconds(cfg.GetValue("Cors:MaxAgeSeconds", 600)));
            if (cfg.GetValue("Cors:AllowCredentials", false)) p.AllowCredentials();
        }));
        s.AddRateLimiter(o =>
        {
            o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
                RateLimitPartition.GetFixedWindowLimiter(ctx.User.FindFirst("sub")?.Value ?? ctx.Connection.RemoteIpAddress?.ToString() ?? "anon",
                    _ => new FixedWindowRateLimiterOptions { PermitLimit = cfg.GetValue("RateLimit:PermitLimit", 600), Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
        });
        s.AddHealthChecks();
        s.AddOptions<AuthOptions>().Bind(cfg.GetSection("Auth")).ValidateDataAnnotations().ValidateOnStart();
        return b;
    }

    public static WebApplication UseEComDefaults(this WebApplication app)
    {
        app.UseExceptionHandler();
        app.UseMiddleware<CorrelationIdMiddleware>();
        app.UseMiddleware<RequestLoggingMiddleware>();
        app.UseResponseCompression();
        app.UseCors();
        app.UseRateLimiter();
        app.UseSwagger();
        app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "v1"));
        app.UseAuthentication();
        app.UseMiddleware<UserLogContextMiddleware>();
        app.UseAuthorization();
        app.UseResponseCaching();
        app.MapHealthChecks("/health").AllowAnonymous();
        return app;
    }
}

public class AuthOptions
{
    [System.ComponentModel.DataAnnotations.Required] public string Authority { get; set; } = "";
}

/// <summary>Loads the nearest .env.local (walking up from the content root) into process env vars, so `dotnet run` just works.</summary>
public static class EnvFile
{
    public static void LoadNearest()
    {
        var dir = new DirectoryInfo(Directory.GetCurrentDirectory());
        while (dir != null)
        {
            var f = Path.Combine(dir.FullName, ".env.local");
            if (File.Exists(f))
            {
                foreach (var line in File.ReadAllLines(f))
                {
                    var t = line.Trim(); if (t.Length == 0 || t.StartsWith('#')) continue;
                    var i = t.IndexOf('='); if (i <= 0) continue;
                    var k = t[..i].Trim(); if (Environment.GetEnvironmentVariable(k) is null) Environment.SetEnvironmentVariable(k, t[(i + 1)..].Trim());
                }
                return;
            }
            dir = dir.Parent;
        }
    }
}
