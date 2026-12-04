public class MenuCateAddVM
{
    public string Name { get; set; }
}

public class SubMenuCateAddVM
{
    public string Name { get; set; }
    public double MinValue { get; set; }
    public double MaxValue { get; set; }
    public int MenuCateID { get; set; }
    public List<MenuDishCateAddVM> MenuDishCates { get; set; }
}

public class MenuDishCateAddVM
{
    public int DishCategoryID { get; set; }
    public int Quantity { get; set; } = 1;
    public int Ratio { get; set; }
}