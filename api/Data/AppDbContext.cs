using Microsoft.EntityFrameworkCore;
using Npgsql;
using CoffeeShop.Api.Coffee;

namespace CoffeeShop.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Order> CoffeeOrders => Set<Order>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Order>(order =>
        {
            order.ToTable("coffee_orders");
            order.HasIndex(o => o.RequestId).IsUnique();
            order.Property(o => o.PickupAt).HasColumnType("timestamp without time zone");
            order.Property(o => o.Status).HasConversion<string>();
            order.HasMany(o => o.Lines).WithOne().OnDelete(DeleteBehavior.Cascade);
        });
        model.Entity<OrderLine>().ToTable("coffee_order_lines");
    }

    /// Neon gives a "postgresql://user:password@host/db" address; Npgsql expects key=value pairs.
    public static string ToConnectionString(string value)
    {
        if (!value.StartsWith("postgres://") && !value.StartsWith("postgresql://")) return value;

        var uri = new Uri(value);
        var user = uri.UserInfo.Split(':', 2);
        var local = uri.Host is "localhost" or "127.0.0.1";
        return new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = uri.AbsolutePath.TrimStart('/'),
            Username = Uri.UnescapeDataString(user[0]),
            Password = user.Length > 1 ? Uri.UnescapeDataString(user[1]) : null,
            SslMode = local ? SslMode.Prefer : SslMode.Require,
        }.ConnectionString;
    }
}
