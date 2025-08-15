using System.ComponentModel.DataAnnotations;

public class UpdateOrderVM
{
    public string OrderID { get; set; }
    public string? Address { get; set; }

    [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
    public string? PhoneNumber { get; set; }
    public DateTime Orderdate { get; set; }
    public int Quantity { get; set; }
    public double Price { get; set; }
    public string? Note { get; set; }
}

public class InforToUpdateOrderVM
{
    public int Status { get; set; }
    public string MenuOrderID { get; set; }
}
