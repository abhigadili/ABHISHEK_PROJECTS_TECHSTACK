using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using ECom.Common.Domain;

namespace ECom.Payment.Api.Domain;

public enum PaymentStatus { Pending, Succeeded, Failed, PartiallyRefunded, Refunded }

public class PaymentRecord : Entity, IOwnedResource
{
    public Guid OrderId { get; set; }
    public Guid UserId { get; set; }
    public decimal Amount { get; set; }
    [MaxLength(3)] public string Currency { get; set; } = "INR";
    [MaxLength(20)] public string Method { get; set; } = "";
    public PaymentStatus Status { get; set; }
    [MaxLength(60)] public string? TransactionRef { get; set; }
    [MaxLength(300)] public string? FailureReason { get; set; }
    public decimal RefundedAmount { get; set; }
    public List<RefundRecord> Refunds { get; set; } = new();
    [NotMapped] public Guid OwnerUserId => UserId;
}

public class RefundRecord : Entity
{
    public Guid PaymentId { get; set; }
    public Guid? ReturnId { get; set; }
    public decimal Amount { get; set; }
    [MaxLength(300)] public string Reason { get; set; } = "";
    [MaxLength(60)] public string Reference { get; set; } = "";
}
