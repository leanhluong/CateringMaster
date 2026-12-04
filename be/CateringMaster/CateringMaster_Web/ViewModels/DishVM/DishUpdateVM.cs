public class DishUpdateVM
{
    public string DishID { get; set; }
    public string DishName { get; set; }
    public string? ImageUrl { get; set; }
    public int DishCategoryID { get; set; }
    public double? DishPrice { get; set; }
    public List<DishItemAddVM> Ingredients { get; set; }
}
