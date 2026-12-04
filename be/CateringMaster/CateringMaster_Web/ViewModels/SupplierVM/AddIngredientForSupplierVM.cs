namespace CateringMaster_Web.ViewModels.SupplierVM
{
    public class AddIngredientForSupplierVM
    {
        public string SupplierID { get; set; }
        public List<Ingredient>? IngredientID { get; set; }

    }

    public class Ingredient
    {
        public string IngredientID { get; set; }
    }
}
