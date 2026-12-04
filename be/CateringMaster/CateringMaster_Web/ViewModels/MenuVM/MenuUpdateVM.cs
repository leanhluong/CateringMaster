public class MenuUpdateVM
{
    public string MenuID { get; set; }
    public int MenuCateID { get; set; }
    public List<MenuItemUpateVM> MenuItems { get; set; }
}

public class MenuItemUpateVM
{
    public string MenuItemID { get; set; }
    public string DishID { get; set; }
    public int DishCategoryID { get; set; }
    public string? Note { get; set; } 
}
