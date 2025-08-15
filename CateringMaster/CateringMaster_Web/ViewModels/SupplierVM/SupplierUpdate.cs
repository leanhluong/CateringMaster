namespace CateringMaster_Web.ViewModels
{
    public class SupplierUpdate
    {
        public string SupplierID { get; set; }
        public string Fullname { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public List<string> IngredientList { get; set; }
    }
}
