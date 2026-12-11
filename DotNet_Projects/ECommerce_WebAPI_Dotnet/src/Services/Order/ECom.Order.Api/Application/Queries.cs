using Dapper;
using ECom.Common.Cqrs;
using ECom.Common.Persistence;
using ECom.Common.Results;
using MediatR;

namespace ECom.Order.Api.Application;

/// <summary>Plain class (not a positional record) so Dapper can map MySQL's SUM() decimal/bigint results onto int/long properties.</summary>
public class OrderListItem
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = "";
    public string Status { get; set; } = "";
    public decimal Total { get; set; }
    public int ItemCount { get; set; }
    public string PaymentMethod { get; set; } = "";
    public string? TrackingNumber { get; set; }
    public DateTime CreatedAt { get; set; }
    public Guid UserId { get; set; }
    public string UserEmail { get; set; } = "";
}
public record MyOrdersQuery(Guid UserId, int Page, int PageSize, string? Status) : IQuery<PagedList<OrderListItem>>;
public record SearchOrdersQuery(int Page, int PageSize, string? Status, string? Q, DateTime? From, DateTime? To) : IQuery<PagedList<OrderListItem>>;
public record OrderStatsQuery : IQuery<object>;

/// <summary>CQRS read side: Dapper.</summary>
public class OrderQueryHandlers(IDbConnectionFactory conns) :
    IRequestHandler<MyOrdersQuery, PagedList<OrderListItem>>, IRequestHandler<SearchOrdersQuery, PagedList<OrderListItem>>, IRequestHandler<OrderStatsQuery, object>
{
    private const string Select = @"SELECT o.Id, o.OrderNumber, o.Status, o.Total, (SELECT COALESCE(SUM(i.Quantity),0) FROM OrderItems i WHERE i.OrderId = o.Id) AS ItemCount,
        o.PaymentMethod, o.TrackingNumber, o.CreatedAt, o.UserId, o.UserEmail FROM Orders o";

    public Task<PagedList<OrderListItem>> Handle(MyOrdersQuery q, CancellationToken ct) =>
        Page("o.IsDeleted = 0 AND o.UserId = @UserId AND (@Status IS NULL OR o.Status = @Status)", new { q.UserId, q.Status }, q.Page, q.PageSize, ct);

    public Task<PagedList<OrderListItem>> Handle(SearchOrdersQuery q, CancellationToken ct) =>
        Page("o.IsDeleted = 0 AND (@Status IS NULL OR o.Status = @Status) AND (@Q IS NULL OR o.OrderNumber LIKE @Like OR o.UserEmail LIKE @Like) AND (@From IS NULL OR o.CreatedAt >= @From) AND (@To IS NULL OR o.CreatedAt < @To)",
            new { q.Status, q.Q, Like = $"%{q.Q}%", q.From, q.To }, q.Page, q.PageSize, ct);

    private async Task<PagedList<OrderListItem>> Page(string where, object args, int page, int size, CancellationToken ct)
    {
        page = Math.Max(1, page); size = Math.Clamp(size, 1, 100);
        var p = new DynamicParameters(args); p.Add("Take", size); p.Add("Skip", (page - 1) * size);
        using var c = await conns.OpenAsync(ct);
        var items = (await c.QueryAsync<OrderListItem>($"{Select} WHERE {where} ORDER BY o.CreatedAt DESC LIMIT @Take OFFSET @Skip", p)).ToList();
        var total = await c.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM Orders o WHERE {where}", p);
        return new PagedList<OrderListItem>(items, page, size, total);
    }

    public async Task<object> Handle(OrderStatsQuery q, CancellationToken ct)
    {
        using var c = await conns.OpenAsync(ct);
        using var m = await ((System.Data.Common.DbConnection)c).QueryMultipleAsync(@"
            SELECT COUNT(*) AS Orders, COALESCE(SUM(CASE WHEN Status IN ('Confirmed','Shipped','Delivered','PartiallyReturned') THEN Total END),0) AS Revenue,
                   COALESCE(AVG(CASE WHEN Status IN ('Confirmed','Shipped','Delivered','PartiallyReturned') THEN Total END),0) AS AvgOrderValue,
                   COALESCE(SUM(CASE WHEN DATE(CreatedAt) = UTC_DATE() THEN 1 ELSE 0 END),0) AS OrdersToday FROM Orders WHERE IsDeleted = 0;
            SELECT Status, COUNT(*) AS Count FROM Orders WHERE IsDeleted = 0 GROUP BY Status;
            SELECT i.ProductId, i.Sku, i.Name, SUM(i.Quantity) AS UnitsSold, SUM(i.Quantity * i.UnitPrice) AS Revenue FROM OrderItems i JOIN Orders o ON o.Id = i.OrderId
              WHERE o.Status IN ('Confirmed','Shipped','Delivered','PartiallyReturned') GROUP BY i.ProductId, i.Sku, i.Name ORDER BY UnitsSold DESC LIMIT 5;
            SELECT COUNT(*) FROM Returns WHERE Status IN ('Requested','Approved');
            SELECT DATE(CreatedAt) AS Day, COUNT(*) AS Orders, SUM(Total) AS Revenue FROM Orders WHERE IsDeleted = 0 AND Status IN ('Confirmed','Shipped','Delivered','PartiallyReturned') AND CreatedAt >= UTC_DATE() - INTERVAL 6 DAY GROUP BY DATE(CreatedAt) ORDER BY Day;");
        var t = await m.ReadFirstAsync<dynamic>();
        return new
        {
            totalOrders = (long)t.Orders, revenue = (decimal)t.Revenue, averageOrderValue = Math.Round((decimal)t.AvgOrderValue, 2), ordersToday = (decimal)t.OrdersToday,
            ordersByStatus = (await m.ReadAsync<dynamic>()).ToDictionary(x => (string)x.Status, x => (long)x.Count),
            topProducts = (await m.ReadAsync<dynamic>()).ToCamel(), pendingReturns = await m.ReadFirstAsync<long>(), salesLast7Days = (await m.ReadAsync<dynamic>()).ToCamel()
        };
    }
}
