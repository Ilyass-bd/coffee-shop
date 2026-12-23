using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using CoffeeShop.Api.Data;

namespace CoffeeShop.Api.Tests;

/// Runs the real server against a throw-away database (start it first with scripts/start-db.ps1).
public class ApiTests : IDisposable
{
    private readonly WebApplicationFactory<Program> _app;

    public ApiTests()
    {
        var server = Environment.GetEnvironmentVariable("TEST_DATABASE_SERVER") ?? "Host=localhost;Port=5433;Username=postgres";
        _app = new WebApplicationFactory<Program>().WithWebHostBuilder(web =>
        {
            web.UseSetting("DATABASE_URL", $"{server};Database=test_{Guid.NewGuid():N};Pooling=false");
            web.UseSetting("AdminKey", "test-key");
            web.UseSetting("OrdersPerMinute", "4");
        });
    }

    public void Dispose()
    {
        using (var scope = _app.Services.CreateScope())
            scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.EnsureDeleted();
        _app.Dispose();
    }

    // Tomorrow at noon is always inside opening hours, whenever the tests run.
    private static object Order(Guid? requestId = null) => new
    {
        requestId = requestId ?? Guid.NewGuid(),
        name = "Amal",
        phone = "0612345678",
        pickupAt = DateTime.UtcNow.Date.AddDays(1).AddHours(12).ToString("yyyy-MM-ddTHH:mm"),
        lines = new[] { new { productId = "nss-nss", quantity = 2, price = 0.01 } },
    };

    private static HttpRequestMessage Admin(HttpMethod method, string url, string key = "test-key", object? body = null)
    {
        var request = new HttpRequestMessage(method, url) { Content = body is null ? null : JsonContent.Create(body) };
        request.Headers.Add("X-Admin-Key", key);
        return request;
    }

    [Fact]
    public async Task Order_is_saved_once_and_admin_can_complete_it()
    {
        var client = _app.CreateClient();
        var id = Guid.NewGuid();

        var first = await client.PostAsJsonAsync("/api/coffee/orders", Order(id));
        var retry = await client.PostAsJsonAsync("/api/coffee/orders", Order(id));

        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        Assert.Equal(HttpStatusCode.OK, retry.StatusCode);

        var list = await (await client.SendAsync(Admin(HttpMethod.Get, "/api/coffee/admin/orders"))).Content.ReadFromJsonAsync<JsonElement>();
        var saved = Assert.Single(list.EnumerateArray());
        Assert.Equal(30, saved.GetProperty("total").GetDecimal());
        Assert.Equal("New", saved.GetProperty("status").GetString());

        var url = $"/api/coffee/admin/orders/{saved.GetProperty("id").GetInt32()}";
        var patched = await client.SendAsync(Admin(HttpMethod.Patch, url, body: new { status = "Ready" }));
        Assert.Equal(HttpStatusCode.NoContent, patched.StatusCode);
    }

    [Theory]
    [InlineData("")]
    [InlineData("wrong")]
    public async Task Admin_needs_the_right_key(string key)
    {
        var response = await _app.CreateClient().SendAsync(Admin(HttpMethod.Get, "/api/coffee/admin/orders", key));
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Errors_have_a_code_and_orders_are_rate_limited()
    {
        var client = _app.CreateClient();

        var bad = await client.PostAsJsonAsync("/api/coffee/orders", new { requestId = Guid.NewGuid(), name = "Amal", phone = "0612345678" });
        Assert.Equal("empty_cart", (await bad.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("error").GetString());

        HttpStatusCode last = default;
        for (var i = 0; i < 4; i++) last = (await client.PostAsJsonAsync("/api/coffee/orders", Order())).StatusCode;
        Assert.Equal(HttpStatusCode.TooManyRequests, last);
    }
}
