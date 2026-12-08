using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// =========================
// CONFIGURE SERVICES
// =========================

// 1. Add Controllers
builder.Services.AddControllers();

// 2. Add Authentication using JWT Bearer
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    // JWT Validation settings
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,                    // Validate issuer
        ValidateAudience = true,                  // Validate audience
        ValidateLifetime = true,                  // Validate token expiration
        ValidateIssuerSigningKey = true,          // Validate signing key
        ValidIssuer = "MyApp",                    // Issuer of the token
        ValidAudience = "MyAppClient",            // Audience of the token
        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes("SuperSecretKey12345")) // Secret key
    };
});

// 3. Add Authorization
builder.Services.AddAuthorization();

// 4. Swagger with JWT support
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter 'Bearer' [space] and your token"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme {
                Reference = new OpenApiReference {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});

var app = builder.Build();

// =========================
// MIDDLEWARE PIPELINE
// =========================
app.UseSwagger();
app.UseSwaggerUI();

app.UseHttpsRedirection();

app.UseAuthentication(); // Must be BEFORE UseAuthorization
app.UseAuthorization();

app.MapControllers();

app.Run();


// =========================
// SAMPLE CONTROLLER
// =========================
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _config;
    public AuthController(IConfiguration config)
    {
        _config = config;
    }

    // Login endpoint to generate JWT
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        // In real scenario, validate username/password from DB
        if (request.Username == "admin" && request.Password == "password")
        {
            var token = GenerateJwtToken(request.Username);
            return Ok(new { Token = token });
        }

        return Unauthorized("Invalid credentials");
    }

    // Protected endpoint
    [HttpGet("profile")]
    [Microsoft.AspNetCore.Authorization.Authorize]
    public IActionResult Profile()
    {
        var username = User.Identity?.Name; // From JWT
        return Ok(new { Message = $"Hello {username}, this is a protected endpoint" });
    }

    private string GenerateJwtToken(string username)
    {
        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("SuperSecretKey12345"));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, username),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: "MyApp",
            audience: "MyAppClient",
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(30),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

// =========================
// MODELS
// =========================
public class LoginRequest
{
    public string Username { get; set; }
    public string Password { get; set; }
}