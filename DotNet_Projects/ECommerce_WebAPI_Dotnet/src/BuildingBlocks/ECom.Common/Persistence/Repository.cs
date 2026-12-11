using System.Linq.Expressions;
using ECom.Common.Domain;
using ECom.Common.Linq;
using ECom.Common.Results;
using Microsoft.EntityFrameworkCore;

namespace ECom.Common.Persistence;

/// <summary>Generic repository (Repository pattern). Constraint: reference-type entities with an Id.</summary>
public interface IRepository<T> where T : class, IEntity
{
    Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<T>> ListAsync(Specification<T>? spec = null, CancellationToken ct = default);
    Task<PagedList<T>> PageAsync(Specification<T>? spec, PageQuery page, CancellationToken ct = default);
    Task<bool> AnyAsync(Specification<T> spec, CancellationToken ct = default);
    Task AddAsync(T entity, CancellationToken ct = default);
    void Update(T entity);
    void Remove(T entity);
}

public interface IUnitOfWork { Task<int> SaveChangesAsync(CancellationToken ct = default); }

public class EfRepository<T>(DbContext db) : IRepository<T> where T : class, IEntity
{
    protected DbSet<T> Set => db.Set<T>();
    public Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default) => Set.FirstOrDefaultAsync(e => e.Id == id, ct);
    public Task<List<T>> ListAsync(Specification<T>? spec = null, CancellationToken ct = default) => Apply(spec).ToListAsync(ct);
    public Task<PagedList<T>> PageAsync(Specification<T>? spec, PageQuery p, CancellationToken ct = default)
        => PagedList<T>.CreateAsync(Apply(spec).OrderByProperty(p.Sort ?? nameof(IEntity.Id), p.Desc), p.Page, p.PageSize, ct);
    public Task<bool> AnyAsync(Specification<T> spec, CancellationToken ct = default) => Set.AnyAsync(spec.Criteria, ct);
    public async Task AddAsync(T entity, CancellationToken ct = default) => await Set.AddAsync(entity, ct);
    public void Update(T entity) => Set.Update(entity);
    public void Remove(T entity) => Set.Remove(entity);
    private IQueryable<T> Apply(Specification<T>? spec) => spec is null ? Set : spec.Apply(Set);
}

public class EfUnitOfWork(DbContext db) : IUnitOfWork
{
    public Task<int> SaveChangesAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
}
