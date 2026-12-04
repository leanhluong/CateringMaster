using CateringMaster_Web.ViewModels.MenuVM;

namespace CateringMaster_Web.ViewModels
{
    public class CustomerInforOrderVM
    {
        public string ContractID { get; set; }
        public string ContractCode { get; set; }
        public Guid CustomerID { get; set; }
        public string CompanyName { get; set; }
        public string RepresentName { get; set; }
        public string Taxcode { get; set; }
        public string Address { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public int ContractStatus { get; set; }
        //public string MenuID { get; set; }
        //public string FoodNames { 
        //    set
        //    {
        //        var lst = value.Split(';');
        //        FoodList = lst.ToList();
        //    }
        //}
        //public List<string> FoodList { get; set; }
    }
}
