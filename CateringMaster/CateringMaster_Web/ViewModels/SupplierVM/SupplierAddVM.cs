namespace CateringMaster_Web.ViewModels.SupplierVM
{
    public class SupplierAddVM
    {
        public string Fullname { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public List<string> IngredientList { get; set; }
    }
}
