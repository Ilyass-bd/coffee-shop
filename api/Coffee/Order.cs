namespace CoffeeShop.Api.Coffee;

public enum OrderStatus { New, Ready, Done, Cancelled }

public class Order
{
    public int Id { get; set; }
    public string Code { get; set; } = "";
    /// Sent by the browser so that a retry never creates the same order twice.
    public Guid RequestId { get; set; }
    public string CustomerName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Note { get; set; } = "";
    /// Local time at the café.
    public DateTime PickupAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public OrderStatus Status { get; set; }
    public decimal Total { get; set; }
    public List<OrderLine> Lines { get; set; } = [];
}

public class OrderLine
{
    public int Id { get; set; }
    public string ProductId { get; set; } = "";
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}
