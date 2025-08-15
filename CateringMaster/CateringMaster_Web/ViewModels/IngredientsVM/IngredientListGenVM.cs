public class IngredientListGenVM
{
    public string IngredientID { get; set; }
    public string IngredientName { get; set; }
    public double Quantity { get; set; }
    public string Unit { get; set; }
    private string _dish { get; set; }
    public string Dishes
    {
        get => string.Join("; ", _dish.Split(';').Distinct());
        set => _dish = value;
    }
}
