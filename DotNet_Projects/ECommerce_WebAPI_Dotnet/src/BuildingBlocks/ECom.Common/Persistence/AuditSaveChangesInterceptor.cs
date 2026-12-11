using ECom.Common.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace ECom.Common.Persistence;

/// <summary>EF Core SaveChanges interceptor: audit timestamps, soft delete, rotates the concurrency stamp.</summary>
public sealed class AuditSaveChangesInterceptor : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(DbContextEventData e, InterceptionResult<int> result, CancellationToken ct = default)
    { Apply(e.Context); return base.SavingChangesAsync(e, result, ct); }

    public override InterceptionResult<int> SavingChanges(DbContextEventData e, InterceptionResult<int> result)
    { Apply(e.Context); return base.SavingChanges(e, result); }

    private static void Apply(DbContext? ctx)
    {
        if (ctx is null) return;
        var now = DateTime.UtcNow;
        foreach (var entry in ctx.ChangeTracker.Entries().ToList())
        {
            if (entry.Entity is IAuditable a)
            {
                if (entry.State == EntityState.Added) a.CreatedAt = now;
                else if (entry.State == EntityState.Modified) a.UpdatedAt = now;
            }
            if (entry.Entity is ISoftDelete sd && entry.State == EntityState.Deleted)
            {
                entry.State = EntityState.Modified; sd.IsDeleted = true; sd.DeletedAt = now;
            }
            if (entry.Entity is Entity ent && entry.State == EntityState.Modified)
                entry.Property(nameof(Entity.ConcurrencyStamp)).CurrentValue = Guid.NewGuid();
        }
        // owned types are table-split into the owner's row: when the owner was turned into a soft delete, keep them as they are
        foreach (var owned in ctx.ChangeTracker.Entries().Where(e => e.State == EntityState.Deleted && e.Metadata.IsOwned()).ToList())
            owned.State = EntityState.Unchanged;
    }
}

public static class ModelBuilderExtensions
{
    /// <summary>Applies the soft-delete global query filter + concurrency token to every Entity type.</summary>
    public static void ApplyEntityConventions(this ModelBuilder mb)
    {
        foreach (var t in mb.Model.GetEntityTypes().Where(t => typeof(Entity).IsAssignableFrom(t.ClrType) && t.BaseType is null))
        {
            var p = System.Linq.Expressions.Expression.Parameter(t.ClrType, "e");
            var body = System.Linq.Expressions.Expression.Equal(
                System.Linq.Expressions.Expression.Property(p, nameof(Entity.IsDeleted)),
                System.Linq.Expressions.Expression.Constant(false));
            mb.Entity(t.ClrType).HasQueryFilter(System.Linq.Expressions.Expression.Lambda(body, p));
            mb.Entity(t.ClrType).Property(nameof(Entity.ConcurrencyStamp)).IsConcurrencyToken();
        }
    }
}
