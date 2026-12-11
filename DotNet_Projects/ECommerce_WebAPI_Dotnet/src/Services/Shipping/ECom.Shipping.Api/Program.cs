using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Shipping.Api.Application;
using ECom.Shipping.Api.Data;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Shipping", typeof(Program).Assembly);
builder.Services.AddEComDb<ShippingDb>(builder.Configuration);
builder.Services.AddEComMessaging<ShippingDb>(builder.Configuration, typeof(Program).Assembly, m => m.ConsumeRabbit(Rabbit.ShippingQueue));
builder.Services.AddSingleton<IShippingMethod, EconomyShipping>();
builder.Services.AddSingleton<IShippingMethod, StandardShipping>();
builder.Services.AddSingleton<IShippingMethod, ExpressShipping>();
builder.Services.AddSingleton<ShippingMethodFactory>();

var app = builder.Build();
await app.MigrateDatabaseAsync<ShippingDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
