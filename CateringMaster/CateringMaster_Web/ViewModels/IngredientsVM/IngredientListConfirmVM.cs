public class IngredientListConfirmVM
{
    public string IngredientOrderID {  get; set; }
    public bool IsEnough { get; set; }
    public string? Notes { get; set; }
    public double? QuantityMissing { get; set; }
}
