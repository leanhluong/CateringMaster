public class MenuItemVM
{
    public string MenuID { get; set; }
    public string MenuItemID { get; set; }
    public string DishId { get; set; }
    public int DishCategoryID { get; set; }
    public string DishName { get; set; }
    public string Notes { get; set; }
    public string? OldItems
    {
        set
        {
            OldDishList = value != null ? value?.Replace("/-/", "</br>") + DishName : null;
        }
    }
    public string OldDishList { get; set; }
}
