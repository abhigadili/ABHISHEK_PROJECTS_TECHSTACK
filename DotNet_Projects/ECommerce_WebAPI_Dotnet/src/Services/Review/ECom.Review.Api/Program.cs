using ECom.Common.Http;
using ECom.Common.Persistence;
using ECom.Common.Web;
using ECom.Contracts;
using ECom.Messaging;
using ECom.Review.Api.Application;
using ECom.Review.Api.Data;
using ECom.Review.Api.Endpoints;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["Urls"]!);
builder.AddEComDefaults("Review", typeof(Program).Assembly, controllers: false);          // minimal APIs only
builder.Services.AddEComDb<ReviewDb>(builder.Configuration);
builder.Services.AddEComMessaging<ReviewDb>(builder.Configuration, typeof(Program).Assembly);   // publishes only
builder.Services.AddServiceClient<IOrderClient, OrderClient>(builder.Configuration, "Services:Order:Url", serviceToken: true);   // OAuth2 client credentials
builder.Services.AddHttpClient("token");
builder.Services.AddScoped<ReviewService>();

var app = builder.Build();
await app.MigrateDatabaseAsync<ReviewDb>();
app.UseEComDefaults();
app.MapReviewEndpoints();
app.Run();

public partial class Program { }
