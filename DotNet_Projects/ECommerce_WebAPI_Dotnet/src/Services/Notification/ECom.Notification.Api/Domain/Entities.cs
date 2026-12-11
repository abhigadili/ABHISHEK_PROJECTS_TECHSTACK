using System.ComponentModel.DataAnnotations;
using ECom.Common.Domain;

namespace ECom.Notification.Api.Domain;

public class NotificationRecord : Entity
{
    public Guid? UserId { get; set; }
    [MaxLength(200)] public string Recipient { get; set; } = "";
    [MaxLength(10)] public string Channel { get; set; } = "";         // email | sms | inapp
    [MaxLength(60)] public string Type { get; set; } = "";
    [MaxLength(200)] public string Subject { get; set; } = "";
    [MaxLength(2000)] public string Body { get; set; } = "";
    [MaxLength(10)] public string Status { get; set; } = "Sent";
    public bool IsRead { get; set; }
}

/// <summary>Local copy of "who is this user" built from UserRegistered events (so we can e-mail users on later events).</summary>
public class UserContact : Entity
{
    public Guid UserId { get; set; }
    [MaxLength(200)] public string Email { get; set; } = "";
    [MaxLength(100)] public string Name { get; set; } = "";
}

public class AuditLogEntry : Entity
{
    [MaxLength(40)] public string Service { get; set; } = "";
    [MaxLength(60)] public string Action { get; set; } = "";
    [MaxLength(80)] public string? EntityId { get; set; }
    [MaxLength(80)] public string? UserId { get; set; }
    [MaxLength(500)] public string? Details { get; set; }
}
