using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ECom.Common.Persistence;

public static class MigrationExtensions
{
    /// <summary>Applies pending EF Core migrations (creates the database if it does not exist). Retries while MySQL is starting.</summary>
    public static async Task MigrateDatabaseAsync<T>(this WebApplication app) where T : DbContext
    {
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<T>();
        var log = scope.ServiceProvider.GetRequiredService<ILogger<T>>();
        for (var i = 1; ; i++)
        {
            try { await db.Database.MigrateAsync(); log.LogInformation("Database migrated ({Context})", typeof(T).Name); return; }
            catch (Exception ex) when (i < 10) { log.LogWarning("DB migrate attempt {N} failed: {Msg}", i, ex.Message); await Task.Delay(3000); }
        }
    }
}
