public class CancelOrderVM
{
    public string CustomerID { get; set; }
    public DateTime OrderDate { get; set; }
    public string MealCateID { get; set; }
    public string Notes { get; set; }
}

public class CancelSpeOrderVM
{
    public string OrderID { get; set; }
    public string Notes { get; set; }
}

