using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using CoffeeShop.Api.Data;

namespace CoffeeShop.Api.Coffee;

public record StatusRequest(OrderStatus Status);

public static class CoffeeEndpoints
{
    /// Demo data: names and phone numbers are erased after this delay.
    private static readonly TimeSpan Retention = TimeSpan.FromDays(7);

    public static void MapCoffee(this WebApplication app)
    {
        var coffee = app.MapGroup("/api/coffee");
        coffee.MapPost("/orders", PlaceOrder).RequireRateLimiting("orders");

        var admin = coffee.MapGroup("/admin").RequireRateLimiting("admin").AddEndpointFilter(RequireAdminKey);
        admin.MapGet("/orders", ListOrders);
        admin.MapPatch("/orders/{id:int}", SetStatus);
    }

    private static async Task<IResult> PlaceOrder(OrderRequest request, AppDbContext db, CoffeeConfig config, TimeProvider clock)
    {
        var existing = await db.CoffeeOrders.FirstOrDefaultAsync(o => o.RequestId == request.RequestId);
        if (existing is not null) return Results.Ok(Receipt(existing));

        var now = clock.GetUtcNow().UtcDateTime;
        var localNow = TimeZoneInfo.ConvertTimeFromUtc(now, TimeZoneInfo.FindSystemTimeZoneById(config.Hours.TimeZone));
        var (order, error) = OrderRules.Build(request, config, localNow);
        if (order is null) return Results.Json(new { error }, statusCode: StatusCodes.Status400BadRequest);

        order.CreatedAt = now;
        order.Code = NewCode();

        await db.CoffeeOrders.Where(o => o.CreatedAt < now - Retention).ExecuteDeleteAsync();
        db.CoffeeOrders.Add(order);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // The same request arrived twice at once: return the order that won.
            db.ChangeTracker.Clear();
            var winner = await db.CoffeeOrders.FirstOrDefaultAsync(o => o.RequestId == request.RequestId);
            if (winner is null) throw;
            return Results.Ok(Receipt(winner));
        }

        return Results.Created((string?)null, Receipt(order));
    }

    private static object Receipt(Order o) => new { o.Code, o.Total, o.PickupAt };

    private static string NewCode() => "AC-" + RandomNumberGenerator.GetString("23456789ABCDEFGHJKMNPQRSTUVWXYZ", 4);

    private static async Task<IResult> ListOrders(AppDbContext db) =>
        Results.Ok(await db.CoffeeOrders.AsNoTracking()
            .Include(o => o.Lines)
            .OrderByDescending(o => o.Id)
            .Take(100)
            .ToListAsync());

    private static async Task<IResult> SetStatus(int id, StatusRequest request, AppDbContext db)
    {
        if (!Enum.IsDefined(request.Status)) return Results.BadRequest();
        var changed = await db.CoffeeOrders.Where(o => o.Id == id)
            .ExecuteUpdateAsync(set => set.SetProperty(o => o.Status, request.Status));
        return changed == 0 ? Results.NotFound() : Results.NoContent();
    }

    private static async ValueTask<object?> RequireAdminKey(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var expected = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>()["AdminKey"];
        if (string.IsNullOrEmpty(expected)) return Results.StatusCode(StatusCodes.Status503ServiceUnavailable);

        var given = context.HttpContext.Request.Headers["X-Admin-Key"].ToString();
        var matches = CryptographicOperations.FixedTimeEquals(
            SHA256.HashData(Encoding.UTF8.GetBytes(given)),
            SHA256.HashData(Encoding.UTF8.GetBytes(expected)));

        return matches ? await next(context) : Results.Unauthorized();
    }
}
