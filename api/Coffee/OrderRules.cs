using System.Text.RegularExpressions;

namespace CoffeeShop.Api.Coffee;

public record LineRequest(string? ProductId, int Quantity);

public record OrderRequest(Guid RequestId, string? Name, string? Phone, string? Note, DateTime? PickupAt, List<LineRequest>? Lines);

/// Business rules, kept free of web and database code so they are easy to test and explain.
public static partial class OrderRules
{
    public const int MaxQuantity = 20;
    public const int MaxLines = 30;

    /// Returns the finished order, or a short error code that the website translates.
    public static (Order? Order, string? Error) Build(OrderRequest request, CoffeeConfig config, DateTime localNow)
    {
        var name = request.Name?.Trim() ?? "";
        if (name.Length is < 2 or > 60) return (null, "bad_name");

        var phone = PhoneNoise().Replace(request.Phone ?? "", "");
        if (!MoroccanPhone().IsMatch(phone)) return (null, "bad_phone");

        var note = request.Note?.Trim() ?? "";
        if (note.Length > 200) return (null, "bad_note");
        if (request.RequestId == Guid.Empty) return (null, "bad_request");

        if (request.Lines is not { Count: > 0 }) return (null, "empty_cart");
        if (request.Lines.Count > MaxLines) return (null, "bad_quantity");

        var lines = new List<OrderLine>();
        foreach (var group in request.Lines.GroupBy(l => l?.ProductId))
        {
            var product = config.Products.FirstOrDefault(p => p.Id == group.Key);
            if (product is null) return (null, "unknown_product");

            var quantity = group.Sum(l => (long)l.Quantity);
            if (group.Any(l => l.Quantity < 1) || quantity > MaxQuantity) return (null, "bad_quantity");

            // The price always comes from the server, never from the browser.
            lines.Add(new OrderLine { ProductId = product.Id, Quantity = (int)quantity, UnitPrice = product.Price });
        }

        var (pickupAt, error) = Pickup(request.PickupAt, config.Hours, localNow);
        if (error is not null) return (null, error);

        return (new Order
        {
            RequestId = request.RequestId,
            CustomerName = name,
            Phone = phone,
            Note = note,
            PickupAt = pickupAt,
            Lines = lines,
            Total = lines.Sum(l => l.UnitPrice * l.Quantity),
        }, null);
    }

    /// No requested time means "as soon as possible", only while the café is open.
    /// A chosen time can be today or tomorrow, inside opening hours.
    public static (DateTime PickupAt, string? Error) Pickup(DateTime? requested, HoursConfig hours, DateTime localNow)
    {
        var earliest = localNow.AddMinutes(hours.PrepMinutes);

        if (requested is null)
        {
            var open = TimeOnly.FromDateTime(localNow) >= hours.Open && TimeOnly.FromDateTime(earliest) <= hours.Close
                       && earliest.Date == localNow.Date;
            return open ? (earliest, null) : (default, "closed_now");
        }

        var at = DateTime.SpecifyKind(requested.Value, DateTimeKind.Unspecified);
        var time = TimeOnly.FromDateTime(at);
        if (time < hours.Open || time > hours.Close) return (default, "outside_hours");
        // One minute of tolerance for the time spent filling in the form.
        if (at < earliest.AddMinutes(-1)) return (default, "too_soon");
        if (at.Date > localNow.Date.AddDays(1)) return (default, "too_far");
        return (at, null);
    }

    [GeneratedRegex(@"[\s.\-()]")]
    private static partial Regex PhoneNoise();

    [GeneratedRegex(@"^(\+212|00212|0)[5-7][0-9]{8}$")]
    private static partial Regex MoroccanPhone();
}
