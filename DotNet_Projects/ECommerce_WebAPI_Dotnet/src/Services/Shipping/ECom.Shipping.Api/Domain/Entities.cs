using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using ECom.Common.Domain;

namespace ECom.Shipping.Api.Domain;

public enum ShipmentStatus { Created, Packed, Shipped, OutForDelivery, Delivered, Cancelled }

public class ShipmentAddress
{
    [MaxLength(120)] public string FullName { get; set; } = "";
    [MaxLength(200)] public string Line1 { get; set; } = "";
    [MaxLength(200)] public string? Line2 { get; set; }
    [MaxLength(100)] public string City { get; set; } = "";
    [MaxLength(100)] public string State { get; set; } = "";
    [MaxLength(20)] public string PostalCode { get; set; } = "";
    [MaxLength(60)] public string Country { get; set; } = "";
    [MaxLength(30)] public string? Phone { get; set; }
}

public class Shipment : Entity, IOwnedResource
{
    public Guid OrderId { get; set; }
    public Guid UserId { get; set; }
    [MaxLength(30)] public string TrackingNumber { get; set; } = "";
    [MaxLength(40)] public string Carrier { get; set; } = "";
    [MaxLength(20)] public string ShippingMethod { get; set; } = "";
    public ShipmentStatus Status { get; set; }
    public decimal Cost { get; set; }
    public DateTime EstimatedDelivery { get; set; }
    public DateTime? ShippedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public ShipmentAddress Address { get; set; } = new();       // owned type
    public List<ShipmentEvent> Events { get; set; } = new();
    [NotMapped] public Guid OwnerUserId => UserId;
}

public class ShipmentEvent : Entity
{
    public Guid ShipmentId { get; set; }
    public ShipmentStatus Status { get; set; }
    [MaxLength(300)] public string? Note { get; set; }
}
