public class MealShiftAddVM
{
    public string CustomerID { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? ContractCode { get; set; }
    public string? Notes { get; set; }
    public List<MealShiftItemAddVM> MealShift { get; set; }
}

public class MealShiftItemAddVM
{
    public int MealCateID { get; set; }
    public int MenuGroupID { get; set; }
    public string? Notes { get; set; }
    public int EstimatedQuantity { get; set; }
    public double Price { get; set; }
}

public class MealShiftConfirmVM
{
    public string ContractID { get; set; }
    public bool IsConfirm { get; set; }
    public string? Reason { get; set; }
}