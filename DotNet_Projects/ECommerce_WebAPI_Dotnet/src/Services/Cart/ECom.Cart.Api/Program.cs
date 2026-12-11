using ECom.Cart.Api.Application;
using ECom.Cart.Api.Data;
using ECom.Common.Http;
using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Cart", typeof(Program).Assembly);
builder.Services.AddEComDb<CartDb>(builder.Configuration);
builder.Services.AddEComMessaging<CartDb>(builder.Configuration, typeof(Program).Assembly, m => m.ConsumeKafka("cart-service", Topics.OrderEvents));
builder.Services.AddServiceClient<ICatalogClient, CatalogClient>(builder.Configuration, "Services:Catalog:Url", serviceToken: false);   // forwards the user's JWT (coupon validation needs auth)
builder.Services.AddScoped<ICartStore, RedisCartStore>();
builder.Services.AddScoped<CartService>();
builder.Services.AddScoped<CartActivityLogger>();

builder.Services.AddHttpClient("token");   // used by the OAuth2 client-credentials handler

var app = builder.Build();
await app.MigrateDatabaseAsync<CartDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
