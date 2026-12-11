using System.ComponentModel.DataAnnotations;
using ECom.Common.Domain;

namespace ECom.Review.Api.Domain;

public class ProductReview : Entity
{
    public Guid ProductId { get; set; }
    public Guid UserId { get; set; }
    [MaxLength(60)] public string UserName { get; set; } = "";
    public int Rating { get; set; }
    [MaxLength(150)] public string? Title { get; set; }
    [MaxLength(2000)] public string? Comment { get; set; }
    public bool IsVerifiedPurchase { get; set; }
    public bool IsHidden { get; set; }
    public int HelpfulCount { get; set; }
}

public class HelpfulVote : Entity
{
    public Guid ReviewId { get; set; }
    public Guid UserId { get; set; }
}
