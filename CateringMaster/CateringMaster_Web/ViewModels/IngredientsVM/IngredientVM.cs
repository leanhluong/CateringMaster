namespace CateringMaster_Web.ViewModels
{
    public class IngredientVM
    {
        public string? IngredientID { get; set; }
        public string? IngredientName { get; set; }
        public string? Unit { get; set; }
    }

    public class IngredientInsertVM
    {
        public string IngredientName { get; set; }
        public string Unit { get; set; }
    }


}
