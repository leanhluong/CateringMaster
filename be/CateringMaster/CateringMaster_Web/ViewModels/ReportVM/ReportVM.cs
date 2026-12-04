public class ReportVM
{
    public string CustomerCode { get; set; }
    public string CompanyName { get; set; }
    public string MealName { get; set; }
    public DateTime? OrderDate { get; set; }
    public string DeliveryNote { get; set; }
    public double Price { get; set; }
    public int EstimatedQuantity { get; set; }
    public int ActualQuantity { get; set; }
    public double TotalPrice { get; set; }
}
