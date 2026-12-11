using ECom.Common.Http;
using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Customer.Api.Clients;
using ECom.Customer.Api.Data;
using ECom.Messaging;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Customer", typeof(Program).Assembly);
builder.Services.AddEComDb<CustomerDb>(builder.Configuration);
builder.Services.AddEComMessaging<CustomerDb>(builder.Configuration, typeof(Program).Assembly, m => m.ConsumeKafka("customer-service", Topics.UserEvents));
builder.Services.AddServiceClient<IProductClient, ProductClient>(builder.Configuration, "Services:Catalog:Url", serviceToken: false);

var app = builder.Build();
await app.MigrateDatabaseAsync<CustomerDb>();
app.UseEComDefaults();
app.MapControllers();
app.Run();

public partial class Program { }
