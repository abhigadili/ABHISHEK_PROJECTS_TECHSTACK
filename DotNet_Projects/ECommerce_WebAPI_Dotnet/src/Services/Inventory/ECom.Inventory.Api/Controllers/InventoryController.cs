using System.ComponentModel.DataAnnotations;
using Asp.Versioning;
using Dapper;
using ECom.Common.Persistence;
using ECom.Common.Results;
using ECom.Common.Security;
using ECom.Inventory.Api.Data;
using ECom.Inventory.Api.Domain;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECom.Inventory.Api.Controllers;

public record AdjustStockRequest([Range(-100000, 100000)] int Delta, [Required] string Reason);
public class StockDto
{
    public StockDto() { }
    public StockDto(Guid productId, string sku, string name, int onHand, int reserved, int available, int reorder, bool isLow)
    { ProductId = productId; Sku = sku; Name = name; QuantityOnHand = onHand; Reserved = reserved; Available = available; ReorderLevel = reorder; IsLow = isLow; }
    public Guid ProductId { get; set; }
    public string Sku { get; set; } = "";
    public string Name { get; set; } = "";
    public int QuantityOnHand { get; set; }
    public int Reserved { get; set; }
    public int Available { get; set; }
    public int ReorderLevel { get; set; }
    public bool IsLow { get; set; }
}

public record AdjustStockCommand(Guid ProductId, int Delta, string Reason) : IRequest<StockDto>;
public class AdjustStockHandler(InventoryDb db) : IRequestHandler<AdjustStockCommand, StockDto>
{
    public async Task<StockDto> Handle(AdjustStockCommand c, CancellationToken ct)
    {
        var s = await db.StockItems.FirstOrDefaultAsync(x => x.ProductId == c.ProductId, ct) ?? throw new NotFoundException("Stock record");
        if (s.QuantityOnHand + c.Delta < s.Reserved) throw new BusinessRuleException("On-hand quantity cannot drop below reserved quantity.");
        s.QuantityOnHand += c.Delta;
        db.StockMovements.Add(new StockMovement { ProductId = c.ProductId, Delta = c.Delta, Kind = "adjust", Reason = c.Reason });
        await db.SaveChangesAsync(ct);
        return new(s.ProductId, s.Sku, s.Name, s.QuantityOnHand, s.Reserved, s.Available, s.ReorderLevel, s.IsLow);
    }
}

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/inventory")]
public class InventoryController(IMediator mediator, IDbConnectionFactory conns, InventoryDb db) : ControllerBase
{
    /// <summary>Public availability check for a list of products (for product pages / cart).</summary>
    [HttpGet("availability"), AllowAnonymous]
    public async Task<IActionResult> Availability([FromQuery] Guid[] ids, CancellationToken ct)
    {
        using var c = await conns.OpenAsync(ct);
        var rows = await c.QueryAsync("SELECT ProductId, (QuantityOnHand - Reserved) AS Available FROM StockItems WHERE IsDeleted = 0 AND ProductId IN @ids", new { ids });
        return Ok(rows.ToCamel());
    }

    [HttpGet, Authorize(Policy = Policies.Staff)]
    public async Task<PagedList<StockDto>> List([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? q = null, [FromQuery] bool lowOnly = false, CancellationToken ct = default)
    {
        using var c = await conns.OpenAsync(ct);
        var size = Math.Clamp(pageSize, 1, 100); var skip = (Math.Max(1, page) - 1) * size;
        var where = "IsDeleted = 0 AND (@q IS NULL OR Sku LIKE @like OR Name LIKE @like) AND (@low = 0 OR (QuantityOnHand - Reserved) <= ReorderLevel)";
        var args = new { q, like = $"%{q}%", low = lowOnly ? 1 : 0, size, skip };
        var items = (await c.QueryAsync<StockDto>($"SELECT ProductId, Sku, Name, QuantityOnHand, Reserved, (QuantityOnHand - Reserved) AS Available, ReorderLevel, ((QuantityOnHand - Reserved) <= ReorderLevel) AS IsLow FROM StockItems WHERE {where} ORDER BY Sku LIMIT @size OFFSET @skip", args)).ToList();
        var total = await c.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM StockItems WHERE {where}", args);
        return new PagedList<StockDto>(items, page, size, total);
    }

    [HttpGet("{productId:guid}"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> Get(Guid productId, CancellationToken ct)
    {
        var s = await db.StockItems.AsNoTracking().FirstOrDefaultAsync(x => x.ProductId == productId, ct);
        return s is null ? NotFound() : Ok(new StockDto(s.ProductId, s.Sku, s.Name, s.QuantityOnHand, s.Reserved, s.Available, s.ReorderLevel, s.IsLow));
    }

    [HttpPost("{productId:guid}/adjust"), Authorize(Policy = Policies.Staff)]
    public async Task<StockDto> Adjust(Guid productId, AdjustStockRequest r, CancellationToken ct) => await mediator.Send(new AdjustStockCommand(productId, r.Delta, r.Reason), ct);

    [HttpGet("{productId:guid}/movements"), Authorize(Policy = Policies.Staff)]
    public async Task<IActionResult> Movements(Guid productId, CancellationToken ct) =>
        Ok(await db.StockMovements.AsNoTracking().Where(m => m.ProductId == productId).OrderByDescending(m => m.CreatedAt).Take(100).Select(m => new { m.Kind, m.Delta, m.Reference, m.Reason, m.CreatedAt }).ToListAsync(ct));

    /// <summary>Low-stock list for the Admin Dashboard.</summary>
    [HttpGet("low-stock"), Authorize(Policy = Policies.StaffOrService)]
    public async Task<IActionResult> LowStock(CancellationToken ct)
    {
        using var c = await conns.OpenAsync(ct);
        return Ok((await c.QueryAsync("SELECT ProductId, Sku, Name, (QuantityOnHand - Reserved) AS Available, ReorderLevel FROM StockItems WHERE IsDeleted = 0 AND (QuantityOnHand - Reserved) <= ReorderLevel ORDER BY Available LIMIT 50")).ToCamel());
    }
}
