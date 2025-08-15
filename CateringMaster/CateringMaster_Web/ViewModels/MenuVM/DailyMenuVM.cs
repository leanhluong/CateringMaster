public class DailyMenuVM
{
    public string MenuID { get; set; }
    public int MenuGroupID { get; set; }
    public string MenuGroupName { get; set; }
    //public int MenuType { get; set; }
    public DateTime MenuDate { get; set; }

    public List<MenuItemVM> MenuItems { get; set; }
}
