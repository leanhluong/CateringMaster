public class MealShiftForHcVM
{
    public string ContractID { get; set; }
    public string CustomerID { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? Notes { get; set; }
    public string? ContractCode { get; set; }
    public List<MealShiftHCItemVM> MealShift { get; set; }
}

public class MealShiftHCItemVM : MealShiftItemVM
{
    public List<string> MenuCateList { get; set; }
    public string MenuCate
    {
        set
        {
            MenuCateList = value.Split(';').ToList();
        }
    }
}