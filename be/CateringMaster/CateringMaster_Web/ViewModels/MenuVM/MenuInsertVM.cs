using CateringMaster_Web.Models;

public class ListMenuInsertVM
{
    public string CustomerID { get; set; }
    public List<MenuInsertVM> Menu { get; set; }
}
public class MenuInsertVM
{
    public string CustomerID { get; set; }
    public int MenuGroupID { get; set; }
    public int MenuCateID { get; set; }
    public DateTime MenuDate { get; set; }
    public List<MenuItemInsertVM> MenuItems { get; set; }
}

public class MenuItemInsertVM
{
    public string DishID { get; set; }
    public int DishCategoryID { get; set; }
}
