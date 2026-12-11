using ECom.Catalog.Api.Application;
using ECom.Catalog.Api.Data;
using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;
using Mapster;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Formatters;
using Microsoft.Extensions.Options;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Catalog", typeof(Program).Assembly);

// ASP.NET Core: only JSON-Patch bodies use Newtonsoft (System.Text.Json stays the default formatter)
builder.Services.AddControllers(o => o.InputFormatters.Insert(0, JsonPatchFormatter.Create()));

builder.Services.AddEComDb<CatalogDb>(builder.Configuration, pooled: true);             // DbContext pooling
builder.Services.AddEComMessaging<CatalogDb>(builder.Configuration, typeof(Program).Assembly,
    m => m.ConsumeKafka("catalog-service", Topics.ReviewEvents, Topics.OrderEvents));

builder.Services.AddSingleton<IDiscountStrategy, PercentageDiscountStrategy>();          // Strategy
builder.Services.AddSingleton<IDiscountStrategy, FixedAmountDiscountStrategy>();
builder.Services.AddSingleton<IDiscountStrategy, TieredDiscountStrategy>();
builder.Services.AddSingleton<IDiscountStrategy, BogoDiscountStrategy>();
builder.Services.AddSingleton<DiscountStrategyFactory>();                                // Factory
builder.Services.AddScoped<CacheInvalidator>();
builder.Services.AddHostedService<CacheInvalidationSubscriber>();
TypeAdapterConfig.GlobalSettings.Default.IgnoreNullValues(false);                        // Mapster

var app = builder.Build();
await app.MigrateDatabaseAsync<CatalogDb>();
using (var scope = app.Services.CreateScope()) await CatalogSeeder.SeedAsync(scope.ServiceProvider.GetRequiredService<CatalogDb>());
app.UseStaticFiles(new StaticFileOptions { FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(Directory.CreateDirectory(Path.Combine(app.Environment.ContentRootPath, "uploads")).FullName), RequestPath = "/uploads" });
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }

static class JsonPatchFormatter
{
    public static NewtonsoftJsonPatchInputFormatter Create()
    {
        var services = new ServiceCollection().AddLogging().AddMvc().AddNewtonsoftJson().Services.BuildServiceProvider();
        return services.GetRequiredService<IOptions<MvcOptions>>().Value.InputFormatters.OfType<NewtonsoftJsonPatchInputFormatter>().First();
    }
}
