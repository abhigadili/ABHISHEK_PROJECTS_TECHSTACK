using System.ComponentModel.DataAnnotations;
using ECom.Common.Domain;

namespace ECom.Inventory.Api.Domain;

public class StockItem : Entity
{
    public Guid ProductId { get; set; }
    [MaxLength(40)] public string Sku { get; set; } = "";
    [MaxLength(200)] public string Name { get; set; } = "";
    public int QuantityOnHand { get; set; }
    public int Reserved { get; set; }
    public int ReorderLevel { get; set; } = 10;
    public int Available => QuantityOnHand - Reserved;
    public bool IsLow => Available <= ReorderLevel;
}

public enum ReservationStatus { Reserved = 0, Committed = 1, Released = 2 }

public class Reservation : Entity
{
    public Guid OrderId { get; set; }
    public ReservationStatus Status { get; set; }
    public List<ReservationLine> Lines { get; set; } = new();
}

public class ReservationLine : Entity
{
    public Guid ReservationId { get; set; }
    public Guid ProductId { get; set; }
    public int Quantity { get; set; }
}

/// <summary>Append-only stock ledger (every change to on-hand/reserved is explained).</summary>
public class StockMovement : Entity
{
    public Guid ProductId { get; set; }
    public int Delta { get; set; }
    [MaxLength(40)] public string Kind { get; set; } = "";     // initial | reserve | release | commit | restock | adjust
    [MaxLength(100)] public string? Reference { get; set; }
    [MaxLength(300)] public string? Reason { get; set; }
}
