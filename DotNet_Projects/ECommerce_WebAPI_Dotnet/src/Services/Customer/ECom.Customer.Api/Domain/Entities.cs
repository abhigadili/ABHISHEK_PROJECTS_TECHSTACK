using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using ECom.Common.Domain;

namespace ECom.Customer.Api.Domain;

public class CustomerProfile : Entity, IOwnedResource
{
    public Guid UserId { get; set; }
    [MaxLength(60)] public string UserName { get; set; } = "";
    [MaxLength(200)] public string Email { get; set; } = "";
    [MaxLength(100)] public string FirstName { get; set; } = "";
    [MaxLength(100)] public string LastName { get; set; } = "";
    [MaxLength(30)] public string? Phone { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public List<Address> Addresses { get; set; } = new();
    public List<WishlistItem> Wishlist { get; set; } = new();
    [NotMapped] public Guid OwnerUserId => UserId;
}

public class Address : Entity
{
    public Guid CustomerProfileId { get; set; }
    [MaxLength(50)] public string Label { get; set; } = "Home";
    [MaxLength(120)] public string FullName { get; set; } = "";
    [MaxLength(200)] public string Line1 { get; set; } = "";
    [MaxLength(200)] public string? Line2 { get; set; }
    [MaxLength(100)] public string City { get; set; } = "";
    [MaxLength(100)] public string State { get; set; } = "";
    [MaxLength(20)] public string PostalCode { get; set; } = "";
    [MaxLength(60)] public string Country { get; set; } = "India";
    [MaxLength(30)] public string? Phone { get; set; }
    public bool IsDefault { get; set; }
}

public class WishlistItem : Entity
{
    public Guid CustomerProfileId { get; set; }
    public Guid ProductId { get; set; }
    [MaxLength(200)] public string ProductName { get; set; } = "";
    public decimal PriceAtAdd { get; set; }
}
