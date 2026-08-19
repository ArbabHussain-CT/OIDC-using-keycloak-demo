using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// 1. Configure Services & CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:6001", "http://localhost:6002", "http://localhost:6003", "http://localhost:6004")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 2. Configure Keycloak OIDC JWT Bearer Authentication
var keycloakAuthority = builder.Configuration["Keycloak:Authority"] ?? "http://localhost:6080/realms/corporate";
var requireHttps = builder.Configuration.GetValue<bool>("Keycloak:RequireHttpsMetadata");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = keycloakAuthority;
        options.RequireHttpsMetadata = requireHttps;
        options.SaveToken = true;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = keycloakAuthority,
            ValidateAudience = false, // Validate audience or leave open for cross-client tokens
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30),
            NameClaimType = "preferred_username",
            RoleClaimType = "roles"
        };

        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                Console.WriteLine($"[DotnetApi] ❌ Authentication failed: {context.Exception.Message}");
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                var username = context.Principal?.Identity?.Name;
                Console.WriteLine($"[DotnetApi] ✓ Token validated for user: {username}");
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireManager", policy => policy.RequireRole("manager"));
    options.AddPolicy("RequireEmployee", policy => policy.RequireRole("employee"));
});

var app = builder.Build();

// 3. Configure HTTP Pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// 4. Public Endpoints
app.MapGet("/api/health", () => Results.Ok(new
{
    status = "healthy",
    runtime = ".NET 8 (ASP.NET Core)",
    port = 6014,
    timestamp = DateTime.UtcNow
}));

// 5. Protected Endpoint (Requires valid Keycloak Bearer Token)
app.MapGet("/api/me", (ClaimsPrincipal user) =>
{
    var username = user.Identity?.Name ?? "Anonymous";
    var sub = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    var email = user.FindFirst(ClaimTypes.Email)?.Value;
    var roles = user.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList();

    return Results.Ok(new
    {
        message = $"Welcome to .NET 8 API, {username}!",
        subject = sub,
        username,
        email,
        roles
    });
}).RequireAuthorization();

// 6. Map Controller Endpoints
app.MapControllers();

app.Run();
