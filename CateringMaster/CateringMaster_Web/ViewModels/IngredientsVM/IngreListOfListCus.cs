public class IngreListOfListCus
{
    public string IngredientID { get; set; }
    public string IngredientName { get; set; }
    public double Quantity { get; set; }
    public string Unit { get; set; }
    public string CustomerID { get; set; }
    public string CompanyName { get; set; }
}


public class IngreListForCus
{
    public string IngredientID { get; set; }
    public string IngredientName { get; set; }
    public double Quantity { get; set; }
    public string Unit { get; set; }
    public string DishID { get; set; }
    public string DishName { get; set; }
    public string Note
    {
        set
        {
            this.Notes = value.Split("/n/").ToList();
        }
    }
    public List<string> Notes { get; set; }
}

public class ListDishIngredient
{
    public string IngredientID { get; set; }
    public string IngredientName { get; set; }
    public double Quantitative { get; set; }
    public double Quantity { get => Quantitative * EstimatedQuantity; }
    public string Unit { get; set; }
    public string DishID { get; set; }
    public string DishName { get; set; }
    public string CompanyName { get; set; }
    public int EstimatedQuantity { get; set; }
    public double Price { get; set; }
}