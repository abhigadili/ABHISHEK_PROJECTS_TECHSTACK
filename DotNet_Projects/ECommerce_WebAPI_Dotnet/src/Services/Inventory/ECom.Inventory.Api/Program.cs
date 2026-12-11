using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Inventory.Api.Application;
using ECom.Inventory.Api.Data;
using ECom.Messaging;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Inventory", typeof(Program).Assembly);
builder.Services.AddEComDb<InventoryDb>(builder.Configuration);
builder.Services.AddEComMessaging<InventoryDb>(builder.Configuration, typeof(Program).Assembly,
    m => m.ConsumeRabbit(Rabbit.InventoryQueue).ConsumeKafka("inventory-service", Topics.ProductEvents, Topics.OrderEvents));
builder.Services.AddScoped<StockService>();
builder.Services.AddScoped<LowStockNotifier>();

var app = builder.Build();
await app.MigrateDatabaseAsync<InventoryDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
