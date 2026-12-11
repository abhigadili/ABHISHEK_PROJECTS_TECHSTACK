using Dapper;
using ECom.Catalog.Api.Data;
using ECom.Catalog.Api.Domain;
using ECom.Common.Cqrs;
using ECom.Common.Persistence;
using ECom.Common.Results;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECom.Catalog.Api.Application;

// ---- queries (Dapper + IMemoryCache(L1)/Redis(L2) via CachingBehavior) ----
public record ListCategoriesQuery : IQuery<List<CategoryDto>>, ICacheableQuery
{
    public string CacheKey => CacheKeys.Categories; public TimeSpan L1 => TimeSpan.FromMinutes(10); public TimeSpan L2 => TimeSpan.FromMinutes(30);
}
public record ListBrandsQuery : IQuery<List<BrandDto>>, ICacheableQuery
{
    public string CacheKey => CacheKeys.Brands; public TimeSpan L1 => TimeSpan.FromMinutes(10); public TimeSpan L2 => TimeSpan.FromMinutes(30);
}

// ---- commands (EF) ----
public record UpsertCategoryCommand(Guid? Id, UpsertCategoryRequest Body) : ICommand<CategoryDto>;
public record DeleteCategoryCommand(Guid Id) : ICommand<bool>;
public record UpsertBrandCommand(Guid? Id, UpsertBrandRequest Body) : ICommand<BrandDto>;
public record DeleteBrandCommand(Guid Id) : ICommand<bool>;

public class TaxonomyHandlers(IDbConnectionFactory conns, CatalogDb db, CacheInvalidator cache) :
    IRequestHandler<ListCategoriesQuery, List<CategoryDto>>, IRequestHandler<ListBrandsQuery, List<BrandDto>>,
    IRequestHandler<UpsertCategoryCommand, CategoryDto>, IRequestHandler<DeleteCategoryCommand, bool>,
    IRequestHandler<UpsertBrandCommand, BrandDto>, IRequestHandler<DeleteBrandCommand, bool>
{
    public async Task<List<CategoryDto>> Handle(ListCategoriesQuery q, CancellationToken ct)
    {
        using var c = await conns.OpenAsync(ct);
        return (await c.QueryAsync<CategoryDto>("SELECT Id, Name, Slug, Description, ParentId FROM Categories WHERE IsDeleted = 0 ORDER BY Name")).ToList();
    }
    public async Task<List<BrandDto>> Handle(ListBrandsQuery q, CancellationToken ct)
    {
        using var c = await conns.OpenAsync(ct);
        return (await c.QueryAsync<BrandDto>("SELECT Id, Name, Slug, Description, LogoUrl FROM Brands WHERE IsDeleted = 0 ORDER BY Name")).ToList();
    }

    public async Task<CategoryDto> Handle(UpsertCategoryCommand c, CancellationToken ct)
    {
        var e = c.Id is null ? new Category() : await db.Categories.FirstOrDefaultAsync(x => x.Id == c.Id, ct) ?? throw new NotFoundException("Category");
        if (c.Id is null) db.Categories.Add(e);
        if (c.Body.ParentId == e.Id && c.Id is not null) throw new BusinessRuleException("A category cannot be its own parent.");
        e.Name = c.Body.Name; e.Slug = Slug.Of(c.Body.Name); e.Description = c.Body.Description; e.ParentId = c.Body.ParentId;
        await db.SaveChangesAsync(ct); await cache.InvalidateAsync(CacheKeys.Categories);
        return new CategoryDto(e.Id, e.Name, e.Slug, e.Description, e.ParentId);
    }
    public async Task<bool> Handle(DeleteCategoryCommand c, CancellationToken ct)
    {
        var e = await db.Categories.FirstOrDefaultAsync(x => x.Id == c.Id, ct); if (e is null) return false;
        if (await db.Products.AnyAsync(p => p.CategoryId == c.Id, ct)) throw new ConflictException("Category still has products.");
        db.Categories.Remove(e); await db.SaveChangesAsync(ct); await cache.InvalidateAsync(CacheKeys.Categories); return true;
    }
    public async Task<BrandDto> Handle(UpsertBrandCommand c, CancellationToken ct)
    {
        var e = c.Id is null ? new Brand() : await db.Brands.FirstOrDefaultAsync(x => x.Id == c.Id, ct) ?? throw new NotFoundException("Brand");
        if (c.Id is null) db.Brands.Add(e);
        e.Name = c.Body.Name; e.Slug = Slug.Of(c.Body.Name); e.Description = c.Body.Description; e.LogoUrl = c.Body.LogoUrl;
        await db.SaveChangesAsync(ct); await cache.InvalidateAsync(CacheKeys.Brands);
        return new BrandDto(e.Id, e.Name, e.Slug, e.Description, e.LogoUrl);
    }
    public async Task<bool> Handle(DeleteBrandCommand c, CancellationToken ct)
    {
        var e = await db.Brands.FirstOrDefaultAsync(x => x.Id == c.Id, ct); if (e is null) return false;
        if (await db.Products.AnyAsync(p => p.BrandId == c.Id, ct)) throw new ConflictException("Brand still has products.");
        db.Brands.Remove(e); await db.SaveChangesAsync(ct); await cache.InvalidateAsync(CacheKeys.Brands); return true;
    }
}
