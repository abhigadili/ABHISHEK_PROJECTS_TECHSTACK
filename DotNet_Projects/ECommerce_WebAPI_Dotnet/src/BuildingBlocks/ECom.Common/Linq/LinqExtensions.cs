using System.Linq.Expressions;
using System.Reflection;

namespace ECom.Common.Linq;

/// <summary>Reusable LINQ helpers: conditional filters, dynamic ordering, predicate builder, set/grouping utilities.</summary>
public static class LinqExtensions
{
    public static IQueryable<T> WhereIf<T>(this IQueryable<T> q, bool cond, Expression<Func<T, bool>> pred) => cond ? q.Where(pred) : q;
    public static IEnumerable<T> WhereIf<T>(this IEnumerable<T> q, bool cond, Func<T, bool> pred) => cond ? q.Where(pred) : q;

    /// <summary>OrderBy/ThenBy chosen at runtime by property name (whitelist = public props of T).</summary>
    public static IQueryable<T> OrderByProperty<T>(this IQueryable<T> q, string property, bool desc)
    {
        var prop = typeof(T).GetProperty(property, BindingFlags.Public | BindingFlags.Instance | BindingFlags.IgnoreCase);
        if (prop is null) return q;
        var p = Expression.Parameter(typeof(T), "x");
        var body = Expression.Property(p, prop);
        var lambda = Expression.Lambda(body, p);
        var method = desc ? "OrderByDescending" : "OrderBy";
        var call = Expression.Call(typeof(Queryable), method, new[] { typeof(T), prop.PropertyType }, q.Expression, Expression.Quote(lambda));
        return q.Provider.CreateQuery<T>(call);
    }

    /// <summary>Lazy batching using yield return (deferred execution).</summary>
    public static IEnumerable<List<T>> Batch<T>(this IEnumerable<T> src, int size)
    {
        var bucket = new List<T>(size);
        foreach (var item in src) { bucket.Add(item); if (bucket.Count == size) { yield return bucket; bucket = new List<T>(size); } }
        if (bucket.Count > 0) yield return bucket;
    }

    /// <summary>Left outer join through GroupJoin + SelectMany(DefaultIfEmpty).</summary>
    public static IEnumerable<TResult> LeftJoin<TO, TI, TK, TResult>(this IEnumerable<TO> outer, IEnumerable<TI> inner,
        Func<TO, TK> ok, Func<TI, TK> ik, Func<TO, TI?, TResult> select)
        => outer.GroupJoin(inner, ok, ik, (o, g) => (o, g)).SelectMany(x => x.g.DefaultIfEmpty(), (x, i) => select(x.o, i));

    /// <summary>Running total using Aggregate.</summary>
    public static IEnumerable<(T Item, decimal Running)> RunningTotal<T>(this IEnumerable<T> src, Func<T, decimal> sel)
    {
        decimal acc = 0;
        foreach (var i in src) { acc += sel(i); yield return (i, acc); }
    }
}

/// <summary>Dynamic predicate composition (And / Or) for Expression trees.</summary>
public static class PredicateBuilder
{
    public static Expression<Func<T, bool>> True<T>() => _ => true;
    public static Expression<Func<T, bool>> False<T>() => _ => false;
    public static Expression<Func<T, bool>> And<T>(this Expression<Func<T, bool>> a, Expression<Func<T, bool>> b)
    {
        var p = a.Parameters[0];
        var body = Expression.AndAlso(a.Body, new Replace(b.Parameters[0], p).Visit(b.Body)!);
        return Expression.Lambda<Func<T, bool>>(body, p);
    }
    public static Expression<Func<T, bool>> Or<T>(this Expression<Func<T, bool>> a, Expression<Func<T, bool>> b)
    {
        var p = a.Parameters[0];
        var body = Expression.OrElse(a.Body, new Replace(b.Parameters[0], p).Visit(b.Body)!);
        return Expression.Lambda<Func<T, bool>>(body, p);
    }
    private sealed class Replace(ParameterExpression from, Expression to) : ExpressionVisitor
    {
        protected override Expression VisitParameter(ParameterExpression node) => node == from ? to : base.VisitParameter(node);
    }
}

/// <summary>Specification pattern: composable, reusable query criteria (+ includes).</summary>
public class Specification<T> where T : class
{
    public Specification(Expression<Func<T, bool>>? criteria = null) => Criteria = criteria ?? PredicateBuilder.True<T>();
    public Expression<Func<T, bool>> Criteria { get; private set; }
    private readonly List<Func<IQueryable<T>, IQueryable<T>>> _shape = new();
    public Specification<T> Shape(Func<IQueryable<T>, IQueryable<T>> f) { _shape.Add(f); return this; }
    public Specification<T> And(Specification<T> other) { Criteria = Criteria.And(other.Criteria); return this; }
    public Specification<T> Or(Specification<T> other) { Criteria = Criteria.Or(other.Criteria); return this; }
    public IQueryable<T> Apply(IQueryable<T> q)
    {
        q = q.Where(Criteria);
        foreach (var s in _shape) q = s(q);
        return q;
    }
}
