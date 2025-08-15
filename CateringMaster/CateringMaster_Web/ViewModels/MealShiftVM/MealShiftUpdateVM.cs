public class MealShiftUpdateVM
{
    public string ContractID { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? ContractCode { get; set; }
    public string? Notes { get; set; }
    public List<MealShiftItemUpdateVM> MealShift { get; set; }
}
public class MealShiftItemUpdateVM
{
    public int MealCateID { get; set; }
    public int MenuGroupID { get; set; }
    public string? Notes { get; set; }
    public int EstimatedQuantity { get; set; }
    public double Price { get; set; }
}
