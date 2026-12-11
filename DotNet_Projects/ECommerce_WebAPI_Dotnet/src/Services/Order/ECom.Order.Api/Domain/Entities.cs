using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using ECom.Common.Domain;

namespace ECom.Order.Api.Domain;

public enum OrderStatus { Pending, Confirmed, Shipped, Delivered, Cancelled, PartiallyReturned, Returned }

public class OrderAddress
{
    [MaxLength(120)] public string FullName { get; set; } = "";
    [MaxLength(200)] public string Line1 { get; set; } = "";
    [MaxLength(200)] public string? Line2 { get; set; }
    [MaxLength(100)] public string City { get; set; } = "";
    [MaxLength(100)] public string State { get; set; } = "";
    [MaxLength(20)] public string PostalCode { get; set; } = "";
    [MaxLength(60)] public string Country { get; set; } = "India";
    [MaxLength(30)] public string? Phone { get; set; }
}

public class Order : Entity, IOwnedResource
{
    [MaxLength(30)] public string OrderNumber { get; set; } = "";
    public Guid UserId { get; set; }
    [MaxLength(200)] public string UserEmail { get; set; } = "";
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public decimal Subtotal { get; set; }
    public decimal Discount { get; set; }
    public decimal ShippingCost { get; set; }
    public decimal Total { get; set; }
    [MaxLength(40)] public string? CouponCode { get; set; }
    [MaxLength(20)] public string PaymentMethod { get; set; } = "";
    [MaxLength(60)] public string? TransactionRef { get; set; }
    [MaxLength(20)] public string ShippingMethod { get; set; } = "standard";
    [MaxLength(30)] public string? TrackingNumber { get; set; }
    [MaxLength(40)] public string? Carrier { get; set; }
    [MaxLength(300)] public string? FailureReason { get; set; }
    public DateTime? ConfirmedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public OrderAddress ShippingAddress { get; set; } = new();     // owned type
    public List<OrderItem> Items { get; set; } = new();
    [NotMapped] public Guid OwnerUserId => UserId;
    public int TotalQuantity => Items.Sum(i => i.Quantity);
}

public class OrderItem : Entity
{
    public Guid OrderId { get; set; }
    public Guid ProductId { get; set; }
    [MaxLength(40)] public string Sku { get; set; } = "";
    [MaxLength(200)] public string Name { get; set; } = "";
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public int ReturnedQuantity { get; set; }
    public decimal LineTotal => UnitPrice * Quantity;
}

/// <summary>Persisted state of the order-placement saga (orchestrator = Order service).</summary>
public class OrderSaga : Entity
{
    public Guid OrderId { get; set; }
    public SagaState State { get; set; } = SagaState.AwaitingInventory;
    [MaxLength(80)] public string? PaymentToken { get; set; }       // demo token; cleared once the payment command is sent
    public DateTime LastUpdatedAt { get; set; } = DateTime.UtcNow;
    [MaxLength(500)] public string? History { get; set; }            // compact trail: "AwaitingInventory>AwaitingPayment>..."
}

public enum ReturnStatus { Requested, Approved, Rejected, RefundPending, Restocking, Completed, Failed }

public class ReturnRequest : Entity, IOwnedResource
{
    public Guid OrderId { get; set; }
    [MaxLength(30)] public string OrderNumber { get; set; } = "";
    public Guid UserId { get; set; }
    [MaxLength(200)] public string UserEmail { get; set; } = "";
    [MaxLength(500)] public string Reason { get; set; } = "";
    public ReturnStatus Status { get; set; } = ReturnStatus.Requested;
    public bool IsCancellation { get; set; }
    public decimal RefundAmount { get; set; }
    [MaxLength(500)] public string? DecisionNote { get; set; }
    public List<ReturnItem> Items { get; set; } = new();
    [NotMapped] public Guid OwnerUserId => UserId;
}

public class ReturnItem : Entity
{
    public Guid ReturnRequestId { get; set; }
    public Guid OrderItemId { get; set; }
    public Guid ProductId { get; set; }
    public int Quantity { get; set; }
}
