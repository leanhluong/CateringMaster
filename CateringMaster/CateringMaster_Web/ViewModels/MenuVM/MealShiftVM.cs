public class MealShiftVM
{
    public string ContractID { get; set; }
    public string CustomerID { get; set; }
    public string CustomerCode { get; set; }
    public string CompanyName { get; set; }
    public string Phone { get; set; }
    public string Email { get; set; }
    public string Address { get; set; }
    public string Taxcode { get; set; }
    public string RepresentName { get; set; }
    public int Status { get; set; }
    public bool IsConfirm { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Reason { get; set; }
    public string? Notes { get; set; }
    public string? ContractCode { get; set; }
    public List<MealShiftItemVM> MealShift { get; set; }
}
public class MealShiftItemVM
{
    public string MealShiftID { get; set; }
    public int MealCateID { get; set; }
    public int MenuGroupID { get; set; }
    public string MealCateName{ get; set; }
    public string? Notes { get; set; }
    public int EstimatedQuantity { get; set; }
    public double Price { get; set; }
}
