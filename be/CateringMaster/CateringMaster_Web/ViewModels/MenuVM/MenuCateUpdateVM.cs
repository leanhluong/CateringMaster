public class SubMenuCateUpdateVM
{
    public int SubMenuCateID { get; set; }
    public string SubMenuCateName { get; set; }
    public double MinValue { get; set; }
    public double MaxValue { get; set; }
    public List<MenuDishCateAddVM> MenuDishCates { get; set; }
}

