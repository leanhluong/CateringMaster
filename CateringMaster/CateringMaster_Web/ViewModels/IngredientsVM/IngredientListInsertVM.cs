namespace CateringMaster_Web.ViewModels
{
    public class DailyIngredientListInsertVM
    {
        public DateTime RequireDate { get; set; }
        public List<IngredientListInsertVM> IngredientList { get; set; }
    }
    public class IngredientListInsertVM : IngredientInsertVM
    {
        public string? IngredientID { get; set; }
        public float Quantity { get; set; }
    }
}
