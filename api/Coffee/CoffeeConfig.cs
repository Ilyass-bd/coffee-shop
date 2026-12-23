using System.Text.Json;

namespace CoffeeShop.Api.Coffee;

/// The parts of coffee-shop/site.config.json that the server needs.
public record CoffeeConfig(HoursConfig Hours, List<ProductConfig> Products)
{
    public static CoffeeConfig Load(string path) =>
        JsonSerializer.Deserialize<CoffeeConfig>(File.ReadAllText(path), new JsonSerializerOptions(JsonSerializerDefaults.Web))
        ?? throw new InvalidOperationException($"Could not read {path}");
}

public record HoursConfig(TimeOnly Open, TimeOnly Close, string TimeZone, int PrepMinutes);

public record ProductConfig(string Id, decimal Price);
