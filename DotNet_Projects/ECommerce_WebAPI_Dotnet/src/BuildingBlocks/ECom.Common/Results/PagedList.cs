using Microsoft.EntityFrameworkCore;

namespace ECom.Common.Results;

/// <summary>Generic paged list; also usable as a covariant read-only view.</summary>
public interface IPagedList<out T>
{
    IReadOnlyList<T> Items { get; }
    int Page { get; }
    int PageSize { get; }
    int TotalCount { get; }
    int TotalPages { get; }
}

public class PagedList<T> : IPagedList<T>
{
    public PagedList(IReadOnlyList<T> items, int page, int pageSize, int total)
    { Items = items; Page = page; PageSize = pageSize; TotalCount = total; }
    public IReadOnlyList<T> Items { get; }
    public int Page { get; }
    public int PageSize { get; }
    public int TotalCount { get; }
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);

    public PagedList<TOut> Map<TOut>(Func<T, TOut> f) => new(Items.Select(f).ToList(), Page, PageSize, TotalCount);

    public static async Task<PagedList<T>> CreateAsync(IQueryable<T> q, int page, int pageSize, CancellationToken ct = default)
    {
        page = Math.Max(1, page); pageSize = Math.Clamp(pageSize, 1, 100);
        var total = await q.CountAsync(ct);
        var items = await q.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
        return new PagedList<T>(items, page, pageSize, total);
    }
}

public record PageQuery(int Page = 1, int PageSize = 20, string? Sort = null, bool Desc = false);
