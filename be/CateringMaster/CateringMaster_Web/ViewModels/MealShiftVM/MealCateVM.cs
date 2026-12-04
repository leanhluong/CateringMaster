using CateringMaster_Web.Models;

public class MealCateVM
{
    public int MealCateID { get; set; }
    public int MenuGroupID { get; set; }
    public string MealCateName { get; set; }
    public TimeSpan TimeBegin { get; set; }
    public TimeSpan TimeEnd { get; set; }
    public List<MealCate> SubMealCate { get; set; }

}
