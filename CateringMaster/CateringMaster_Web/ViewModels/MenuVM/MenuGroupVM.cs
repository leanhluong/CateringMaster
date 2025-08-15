public class MenuGroupVM
{
    public int MenuGroupID { get; set; }
    public string MenuGroupName { get; set; }
    public double Price { get; set; }
    public string MealCate
    {
        set
        {
            MenuGroupName = value == "2" ? MenuGroupName.Replace(" + đêm", "") : value == "4" ? MenuGroupName.Replace(" trưa +", "") : MenuGroupName;
        }
    }
}

public class MenuGroupAddVM
{
    public string MenuGroupName { get; set; }
    public List<string> MealShiftID { get; set; }
}