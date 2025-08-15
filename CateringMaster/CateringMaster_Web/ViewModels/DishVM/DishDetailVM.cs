public class DishDetailVM
{
    public string DishID { get; set; }
    public string DishName { get; set; }
    public int DishCategoryID { get; set; }
    public string DishCategoryName { get; set; }
    public double? DishPrice { get; set; }
    public string ImageUrl { get; set; }
    public bool IsActive { get; set; }
    public string CreatedBy { get; set; }
    public DateTime CreatedDate { get; set; }
    public List<DishItemVM> Ingredients { get; set; }
}

public class DishItemVM
{
    public int ID { get; set; }
    public string DishID { get; set; }
    public string IngredientID { get; set; }
    public string IngredientName { get; set; }
    public double Quantity { get; set; }
    public string Unit { get; set; } = "g";
}