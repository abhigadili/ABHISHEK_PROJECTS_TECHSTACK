using ECom.Common.Http;
using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Order.Api.Application;
using ECom.Order.Api.Background;
using ECom.Order.Api.Data;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Order", typeof(Program).Assembly);
builder.Services.AddEComDb<OrderDb>(builder.Configuration);
builder.Services.AddEComMessaging<OrderDb>(builder.Configuration, typeof(Program).Assembly,
    m => m.ConsumeRabbit(Rabbit.OrderRepliesQueue).ConsumeKafka("order-service", Topics.ShippingEvents));

builder.Services.AddServiceClient<ICartClient, CartClient>(builder.Configuration, "Services:Cart:Url", serviceToken: false);        // caller's JWT forwarded
builder.Services.AddServiceClient<ICatalogClient, CatalogClient>(builder.Configuration, "Services:Catalog:Url", serviceToken: true); // OAuth2 client credentials
builder.Services.AddServiceClient<IShippingClient, ShippingClient>(builder.Configuration, "Services:Shipping:Url", serviceToken: false);
builder.Services.AddHttpClient("token");                                                                                          // used by ServiceTokenHandler

builder.Services.AddScoped<SagaOrchestrator>();
builder.Services.AddScoped<ReturnOrchestrator>();
builder.Services.AddHostedService<SagaTimeoutService>();

var app = builder.Build();
await app.MigrateDatabaseAsync<OrderDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
