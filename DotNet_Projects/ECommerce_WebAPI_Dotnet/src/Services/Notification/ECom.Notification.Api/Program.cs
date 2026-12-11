using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Notification.Api.Application;
using ECom.Notification.Api.Data;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Notification", typeof(Program).Assembly);
builder.Services.AddEComDb<NotificationDb>(builder.Configuration);
builder.Services.AddEComMessaging<NotificationDb>(builder.Configuration, typeof(Program).Assembly,
    m => m.ConsumeKafka("notification-service", Topics.UserEvents, Topics.OrderEvents, Topics.ShippingEvents, Topics.AuditEvents));
builder.Services.AddSingleton<INotificationChannel, EmailChannel>();     // Strategy implementations
builder.Services.AddSingleton<INotificationChannel, SmsChannel>();
builder.Services.AddSingleton<INotificationChannel, InAppChannel>();
builder.Services.AddSingleton<NotificationChannelFactory>();             // Factory
builder.Services.AddScoped<NotificationService>();

var app = builder.Build();
await app.MigrateDatabaseAsync<NotificationDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
