using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using CoffeeShop.Api.Coffee;
using CoffeeShop.Api.Data;

var builder = WebApplication.CreateBuilder(args);

// DATABASE_URL is set by the host. Locally we use the private database started by scripts/start-db.ps1.
var database = builder.Configuration["DATABASE_URL"]
    ?? (builder.Environment.IsDevelopment() ? "Host=localhost;Port=5433;Database=coffee_shop;Username=postgres" : null)
    ?? throw new InvalidOperationException("Set the DATABASE_URL environment variable.");

builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(AppDbContext.ToConnectionString(database)));
builder.Services.AddSingleton(CoffeeConfig.Load(Path.Combine(AppContext.BaseDirectory, "config", "coffee.json")));
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 16 * 1024);

var origins = (builder.Configuration["AllowedOrigins"] ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod()));

// Behind the host's proxy, the visitor's address arrives in X-Forwarded-For.
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    PerVisitor("orders", builder.Configuration.GetValue("OrdersPerMinute", 10));
    PerVisitor("admin", 60);

    void PerVisitor(string name, int perMinute) => o.AddPolicy(name, http => RateLimitPartition.GetFixedWindowLimiter(
        http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = perMinute, Window = TimeSpan.FromMinutes(1) }));
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();

app.UseForwardedHeaders();
app.UseCors();
app.UseRateLimiter();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapCoffee();

app.Run();

public partial class Program;
