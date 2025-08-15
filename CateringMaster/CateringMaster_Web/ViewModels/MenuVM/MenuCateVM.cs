public class MenuCateVM
{
    public int MenuCateID { get; set; }
    public string MenuCateName { get; set; }
    public List<SubMenuCateVM> SubMenuCates { get; set; }
}

public class SubMenuCateVM
{
    public int SubMenuCateID { get; set; }
    public string SubMenuCateName { get; set; }
    public double MinValue { get; set; }
    public double MaxValue { get; set; }
    public int? MenuCateID { get; set; }
    public bool IsDelete { get; set; }
    public List<MenuDishCateVM> MenuDishCates { get; set; }
}

public class MenuDishCateVM
{
    public int ID { get; set; }
    public int SubMenuCateID { get; set; }
    public int DishCategoryID { get; set; }
    public string DishCategoryName { get; set; }
    public int Quantity { get; set; } = 1;
    public int Ratio { get; set; }
}