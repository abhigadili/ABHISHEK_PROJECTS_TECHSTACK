namespace ECom.Contracts;

/// <summary>Base type of every integration message (event or command) that crosses a service boundary.</summary>
public abstract record IntegrationMessage
{
    public Guid MessageId { get; init; } = Guid.NewGuid();
    public DateTime OccurredOn { get; init; } = DateTime.UtcNow;
    public string? CorrelationId { get; set; }
}

/// <summary>Kafka topic names (event streaming: many consumers, replayable).</summary>
public static class Topics
{
    public const string UserEvents = "ecom.user-events";
    public const string ProductEvents = "ecom.product-events";
    public const string OrderEvents = "ecom.order-events";
    public const string ShippingEvents = "ecom.shipping-events";
    public const string ReviewEvents = "ecom.review-events";
    public const string AuditEvents = "ecom.audit-events";
    public const string DeadLetter = "ecom.dead-letter-events";
    public static readonly string[] All = { UserEvents, ProductEvents, OrderEvents, ShippingEvents, ReviewEvents, AuditEvents, DeadLetter };
}

/// <summary>RabbitMQ topology (command/reply messaging used by the sagas).</summary>
public static class Rabbit
{
    public const string CommandsExchange = "ecom.commands";
    public const string RepliesExchange = "ecom.replies";

    public const string InventoryQueue = "inventory.commands";
    public const string PaymentQueue = "payment.commands";
    public const string ShippingQueue = "shipping.commands";
    public const string OrderRepliesQueue = "order.saga.replies";

    public const string KeyReserveInventory = "inventory.reserve";
    public const string KeyReleaseInventory = "inventory.release";
    public const string KeyRestockInventory = "inventory.restock";
    public const string KeyProcessPayment = "payment.process";
    public const string KeyRefundPayment = "payment.refund";
    public const string KeyCreateShipment = "shipping.create";
    public const string KeyOrderReply = "order.saga";
}

public record ShippingAddress(string FullName, string Line1, string? Line2, string City, string State, string PostalCode, string Country, string? Phone);
public record OrderLine(Guid ProductId, string Sku, string Name, int Quantity, decimal UnitPrice);
public record StockLine(Guid ProductId, int Quantity);

// ---------------- Kafka events ----------------
public record UserRegistered(Guid UserId, string UserName, string Email, string FirstName, string LastName, string[] Roles) : IntegrationMessage;
public record ProductCreated(Guid ProductId, string Sku, string Name, decimal Price, int InitialStock, int ReorderLevel) : IntegrationMessage;
public record ProductUpdated(Guid ProductId, string Name, decimal Price, bool IsActive) : IntegrationMessage;
public record ProductDeleted(Guid ProductId) : IntegrationMessage;
public record ProductRatingChanged(Guid ProductId, double AverageRating, int RatingCount) : IntegrationMessage;
public record ReviewCreated(Guid ReviewId, Guid ProductId, Guid UserId, int Rating) : IntegrationMessage;

public record OrderPlaced(Guid OrderId, string OrderNumber, Guid UserId, string UserEmail, decimal Total, string? CouponCode, OrderLine[] Items) : IntegrationMessage;
public record OrderConfirmed(Guid OrderId, string OrderNumber, Guid UserId, string UserEmail, decimal Total, string? CouponCode) : IntegrationMessage;
public record OrderCancelled(Guid OrderId, string OrderNumber, Guid UserId, string UserEmail, string Reason) : IntegrationMessage;
public record ReturnRequested(Guid ReturnId, Guid OrderId, string OrderNumber, Guid UserId, string UserEmail, string Reason) : IntegrationMessage;
public record ReturnDecided(Guid ReturnId, Guid OrderId, string OrderNumber, Guid UserId, string UserEmail, bool Approved, string? Note) : IntegrationMessage;
public record ReturnCompleted(Guid ReturnId, Guid OrderId, string OrderNumber, Guid UserId, string UserEmail, decimal RefundAmount) : IntegrationMessage;

public record ShipmentStatusChanged(Guid ShipmentId, Guid OrderId, Guid UserId, string TrackingNumber, string Status) : IntegrationMessage;
public record AuditEvent(string Service, string Action, string? EntityId, string? UserId, string? Details) : IntegrationMessage;

// ---------------- RabbitMQ commands ----------------
public record ReserveInventoryCommand(Guid OrderId, StockLine[] Items) : IntegrationMessage;
public record ReleaseInventoryCommand(Guid OrderId, string Reason) : IntegrationMessage;
public record RestockInventoryCommand(Guid ReturnId, Guid OrderId, StockLine[] Items) : IntegrationMessage;
public record ProcessPaymentCommand(Guid OrderId, Guid UserId, decimal Amount, string Method, string? PaymentToken) : IntegrationMessage;
public record RefundPaymentCommand(Guid OrderId, Guid? ReturnId, decimal Amount, string Reason) : IntegrationMessage;
public record CreateShipmentCommand(Guid OrderId, Guid UserId, ShippingAddress Address, string ShippingMethod, int TotalQuantity) : IntegrationMessage;

// ---------------- RabbitMQ saga replies (to Order service) ----------------
public record InventoryReserved(Guid OrderId) : IntegrationMessage;
public record InventoryReservationFailed(Guid OrderId, string Reason) : IntegrationMessage;
public record InventoryReleased(Guid OrderId) : IntegrationMessage;
public record InventoryRestocked(Guid ReturnId, Guid OrderId) : IntegrationMessage;
public record PaymentSucceeded(Guid OrderId, Guid PaymentId, string TransactionRef) : IntegrationMessage;
public record PaymentFailed(Guid OrderId, string Reason) : IntegrationMessage;
public record PaymentRefunded(Guid OrderId, Guid? ReturnId, Guid PaymentId, decimal Amount) : IntegrationMessage;
public record PaymentRefundFailed(Guid OrderId, Guid? ReturnId, string Reason) : IntegrationMessage;
public record ShipmentCreated(Guid OrderId, Guid ShipmentId, string TrackingNumber, string Carrier, decimal Cost, DateTime EstimatedDelivery) : IntegrationMessage;
public record ShipmentFailed(Guid OrderId, string Reason) : IntegrationMessage;
