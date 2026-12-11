using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Payment.Api.Application;
using ECom.Payment.Api.Data;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Payment", typeof(Program).Assembly);
builder.Services.AddEComDb<PaymentDb>(builder.Configuration);
builder.Services.AddEComMessaging<PaymentDb>(builder.Configuration, typeof(Program).Assembly, m => m.ConsumeRabbit(Rabbit.PaymentQueue));
builder.Services.AddSingleton<IPaymentProvider, CardProvider>();      // Strategy implementations
builder.Services.AddSingleton<IPaymentProvider, UpiProvider>();
builder.Services.AddSingleton<IPaymentProvider, WalletProvider>();
builder.Services.AddSingleton<IPaymentProvider, CodProvider>();
builder.Services.AddSingleton<PaymentProviderFactory>();              // Factory
builder.Services.AddSingleton<ResilientGateway>();                    // Retry + Circuit breaker

var app = builder.Build();
await app.MigrateDatabaseAsync<PaymentDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
