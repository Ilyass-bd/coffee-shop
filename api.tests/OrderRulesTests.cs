using CoffeeShop.Api.Coffee;

namespace CoffeeShop.Api.Tests;

public class OrderRulesTests
{
    private static readonly CoffeeConfig Config = new(
        new HoursConfig(new TimeOnly(7, 30), new TimeOnly(21, 30), "Africa/Casablanca", 10),
        [new ProductConfig("espresso", 12), new ProductConfig("latte", 24)]);

    private static readonly DateTime Noon = new(2026, 3, 10, 12, 0, 0);

    private static OrderRequest Request(DateTime? pickup = null, string name = "Amal", string phone = "06 12 34 56 78",
        params LineRequest[] lines) =>
        new(Guid.NewGuid(), name, phone, null, pickup, lines.Length > 0 ? [.. lines] : [new("espresso", 1)]);

    [Fact]
    public void Total_uses_server_prices_and_merges_duplicate_lines()
    {
        var (order, error) = OrderRules.Build(Request(lines: [new("espresso", 2), new("latte", 1), new("espresso", 1)]), Config, Noon);

        Assert.Null(error);
        Assert.Equal(60, order!.Total);
        Assert.Equal(2, order.Lines.Count);
        Assert.Equal(Noon.AddMinutes(10), order.PickupAt);
    }

    [Theory]
    [InlineData("espresso", 0, "bad_quantity")]
    [InlineData("espresso", 21, "bad_quantity")]
    [InlineData("pizza", 1, "unknown_product")]
    public void Bad_lines_are_refused(string product, int quantity, string expected) =>
        Assert.Equal(expected, OrderRules.Build(Request(lines: new LineRequest(product, quantity)), Config, Noon).Error);

    [Theory]
    [InlineData("A", "0612345678", "bad_name")]
    [InlineData("Amal", "12345", "bad_phone")]
    [InlineData("Amal", "0112345678", "bad_phone")]
    public void Bad_contact_details_are_refused(string name, string phone, string expected) =>
        Assert.Equal(expected, OrderRules.Build(Request(name: name, phone: phone), Config, Noon).Error);

    [Theory]
    [InlineData("+212 6 12 34 56 78")]
    [InlineData("07-12-34-56-78")]
    public void Moroccan_phone_formats_are_accepted(string phone) =>
        Assert.Null(OrderRules.Build(Request(phone: phone), Config, Noon).Error);

    [Theory]
    [InlineData(7, 30, null)]
    [InlineData(21, 20, null)]
    [InlineData(7, 29, "closed_now")]
    [InlineData(21, 21, "closed_now")]
    [InlineData(23, 55, "closed_now")]
    public void As_soon_as_possible_only_while_open(int hour, int minute, string? expected) =>
        Assert.Equal(expected, OrderRules.Pickup(null, Config.Hours, Noon.Date.AddHours(hour).AddMinutes(minute)).Error);

    [Theory]
    [InlineData(0, 15, 0, null)]            // later today
    [InlineData(1, 7, 30, null)]            // tomorrow at opening
    [InlineData(0, 12, 5, "too_soon")]
    [InlineData(-1, 15, 0, "too_soon")]
    [InlineData(0, 22, 0, "outside_hours")]
    [InlineData(2, 9, 0, "too_far")]
    public void Chosen_time_must_be_reachable_and_inside_hours(int days, int hour, int minute, string? expected) =>
        Assert.Equal(expected, OrderRules.Pickup(Noon.Date.AddDays(days).AddHours(hour).AddMinutes(minute), Config.Hours, Noon).Error);
}
