using System.ComponentModel.DataAnnotations;

public class CreateOrderVM
{
    public string? Address { get; set; }

    [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
    public string? PhoneNumber { get; set; }
    public DateTime Orderdate { get; set; }
    public int Quantity { get; set; }
    public double Price { get; set; }
    public string? Note { get; set; }
    public List<MenuItem> MenuItems { get; set; }
}

public class MenuItem
{
    public string DishID { get; set; }
    public string DishCategoryID { get; set; }
}

public class InforToOrder
{
    public string CustomerID { get; set; }
    public string CustomerCode { get; set; }
    public string HeadChefID { get; set; }
    public int NumOrders { get; set; }

}