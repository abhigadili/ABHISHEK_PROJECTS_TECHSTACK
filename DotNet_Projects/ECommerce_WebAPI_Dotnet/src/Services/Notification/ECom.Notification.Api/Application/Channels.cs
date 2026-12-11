using ECom.Notification.Api.Data;
using ECom.Notification.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ECom.Notification.Api.Application;

public record OutgoingMessage(Guid? UserId, string Recipient, string Type, string Subject, string Body);

/// <summary>Strategy pattern: one implementation per delivery channel. All are SIMULATED (log + persisted row); plug in SMTP/Twilio here.</summary>
public interface INotificationChannel { string Name { get; } NotificationRecord Send(OutgoingMessage m); }

public class EmailChannel(ILogger<EmailChannel> log) : INotificationChannel
{
    public string Name => "email";
    public NotificationRecord Send(OutgoingMessage m) { log.LogInformation("[SIMULATED EMAIL] to={To} subject=\"{Subject}\"", m.Recipient, m.Subject); return Build(m); }
    private NotificationRecord Build(OutgoingMessage m) => new() { UserId = m.UserId, Recipient = m.Recipient, Channel = Name, Type = m.Type, Subject = m.Subject, Body = m.Body };
}
public class SmsChannel(ILogger<SmsChannel> log) : INotificationChannel
{
    public string Name => "sms";
    public NotificationRecord Send(OutgoingMessage m) { log.LogInformation("[SIMULATED SMS] to={To} text=\"{Subject}\"", m.Recipient, m.Subject); return new() { UserId = m.UserId, Recipient = m.Recipient, Channel = Name, Type = m.Type, Subject = m.Subject, Body = m.Subject }; }
}
public class InAppChannel : INotificationChannel
{
    public string Name => "inapp";
    public NotificationRecord Send(OutgoingMessage m) => new() { UserId = m.UserId, Recipient = m.UserId?.ToString() ?? m.Recipient, Channel = Name, Type = m.Type, Subject = m.Subject, Body = m.Body };
}

/// <summary>Factory pattern: channel lookup by name.</summary>
public class NotificationChannelFactory(IEnumerable<INotificationChannel> channels)
{
    private readonly Dictionary<string, INotificationChannel> _map = channels.ToDictionary(c => c.Name);
    public INotificationChannel For(string name) => _map[name];
}

public class NotificationService(NotificationDb db, NotificationChannelFactory factory)
{
    public void Dispatch(OutgoingMessage m, params string[] channels)
    { foreach (var c in channels) db.Notifications.Add(factory.For(c).Send(m)); }

    public async Task<(Guid? Id, string Email)> ResolveAsync(Guid userId, CancellationToken ct)
    {
        var c = await db.Contacts.AsNoTracking().FirstOrDefaultAsync(x => x.UserId == userId, ct);
        return (userId, c?.Email ?? $"user-{userId}@unknown.local");
    }
}
