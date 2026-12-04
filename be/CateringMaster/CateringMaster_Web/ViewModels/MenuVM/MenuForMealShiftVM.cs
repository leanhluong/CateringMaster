public class MenuForMealShiftVM
{
    public string MealShiftID { get; set; }
    public string MealCateName { get; set; }
    public List<MS_MenuCateItemVM> ListMenuCate { get; set; }
}

public class MS_MenuCateItemVM
{
    public int MenuCateID { get; set; }
    public string MenuCateName { get; set; }
    public int SubMenuCateID { get; set; }
    public string SubMenuCateName { get; set; }
}

public class MS_MenuCateForAddVM
{
    public int MenuCateID { get; set; }
    public string MenuCateName { get; set; }
    public List<MS_SubMenuCateForAddVM> SubMenuCate { get; set; }
}

public class MS_SubMenuCateForAddVM
{
    public int SubMenuCateID { get; set; }
    public string SubMenuCateName { get; set; }
    public int MenuCateID { get; set; }
}