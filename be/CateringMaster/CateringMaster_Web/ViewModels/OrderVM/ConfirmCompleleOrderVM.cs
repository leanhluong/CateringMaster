public class ConfirmCompleleOrderVM
{
    public string OrderID { get; set; }
    public string? Notes { get; set; }
    public string DeliveryNoteImage { get; set; }
    public List<MenuOrderConfVM> menus { get; set; }
}

public class MenuOrderConfVM
{
    public string MenuOrderID { get; set; }
    public int ActualQuantity { get; set; }
    public double TotalPrice { get; set; }
}