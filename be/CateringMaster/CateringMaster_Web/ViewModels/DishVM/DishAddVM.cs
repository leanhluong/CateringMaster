public class DishAddVM
{
    public string DishName { get; set; }
    public string? ImageUrl { get; set; }
    public string CategoryID { get; set; }
    public double? DishPrice { get; set; }
    public List<DishItemAddVM> Ingredients { get; set; }
}

public class DishItemAddVM
{
    public string IngredientID { get; set; }
    public double Quantity { get; set; }
    public string Unit { get; set; } = "g";
}
