namespace CateringMaster_Web.Models
{
    public class Supplier
    {
        public string SupplierID { get; set; }
        public string Fullname { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public DateTime CreatedDate { get; set; }
        public string CreatedBy { get; set; }
        public bool IsActive { get; set; }
        public string IngredientNames { get; set; }
        public string? igdList { set
            {
                IngredientList = value.Split(";").ToList();
            } 
        }
        public List<string> IngredientList { get; set; }
    }
}
