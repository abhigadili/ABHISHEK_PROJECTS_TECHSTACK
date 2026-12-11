using System.Data;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MySqlConnector;

namespace ECom.Common.Persistence;

/// <summary>Factory pattern: creates open MySQL connections for Dapper (read side of CQRS).</summary>
public interface IDbConnectionFactory { Task<IDbConnection> OpenAsync(CancellationToken ct = default); }

public class MySqlConnectionFactory(string connectionString) : IDbConnectionFactory
{
    public async Task<IDbConnection> OpenAsync(CancellationToken ct = default)
    { var c = new MySqlConnection(connectionString); await c.OpenAsync(ct); return c; }
}

public static class DbExtensions
{
    /// <summary>Replaces ${VAR} placeholders in the connection string with environment variables (credentials stay out of source).</summary>
    public static string ResolveConnectionString(this IConfiguration cfg, string name = "Default")
    {
        var raw = cfg.GetConnectionString(name) ?? throw new InvalidOperationException($"ConnectionStrings:{name} missing");
        return Regex.Replace(raw, @"\$\{(\w+)\}", m => Environment.GetEnvironmentVariable(m.Groups[1].Value) ?? cfg[m.Groups[1].Value] ?? "");
    }

    public static IServiceCollection AddEComDb<TContext>(this IServiceCollection s, IConfiguration cfg, Action<DbContextOptionsBuilder>? extra = null, bool pooled = false) where TContext : DbContext
    {
        var cs = cfg.ResolveConnectionString();
        s.AddSingleton<AuditSaveChangesInterceptor>();
        void Configure(IServiceProvider sp, DbContextOptionsBuilder o)
        {
            o.UseMySql(cs, new MySqlServerVersion(new Version(8, 0, 36)), my => my.EnableRetryOnFailure(3).UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery));
            o.AddInterceptors(sp.GetRequiredService<AuditSaveChangesInterceptor>());
            extra?.Invoke(o);
        }
        if (pooled) s.AddDbContextPool<TContext>(Configure);   // DbContext pooling (Catalog)
        else s.AddDbContext<TContext>(Configure);
        s.AddSingleton<IDbConnectionFactory>(new MySqlConnectionFactory(cs));
        s.AddScoped<IUnitOfWork>(sp => new EfUnitOfWork(sp.GetRequiredService<TContext>()));
        s.AddScoped<DbContext>(sp => sp.GetRequiredService<TContext>());
        s.AddScoped(typeof(IRepository<>), typeof(EfRepository<>));
        return s;
    }
}

public static class DapperJsonExtensions
{
    /// <summary>Dapper dynamic rows serialize with their column casing (PascalCase). This projects them to camelCase dictionaries for a consistent API.</summary>
    public static List<Dictionary<string, object?>> ToCamel(this IEnumerable<dynamic> rows) =>
        rows.Select(r => ((IDictionary<string, object>)r).ToDictionary(k => char.ToLowerInvariant(k.Key[0]) + k.Key[1..], v => (object?)v.Value)).ToList();
}
