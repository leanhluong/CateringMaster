namespace CateringMaster_Web.ViewModels
{
    public class OrderDetailVM : CustomerInforOrderVM
    {
        public string OrderID { get; set; }
        public string OrderCode { get; set; }
        public DateTime OrderDate { get; set; }
        public TimeSpan? TimeOrder { get; set; }
        public TimeSpan? TimeBegin { get; set; }
        public TimeSpan? TimeEnd { get; set; }
        public string Note { get; set; }
        public string DeliveryNoteImage { get; set; }
        public int Status { get; set; }
        public double TotalPrice { get; set; }
        public string HCName { get; set; }
        public string HCPhone { get; set; }
        public string HCMail { get; set; }
        public string DriverID { get; set; }
        public string DriverName { get; set; }
        public string DriverPhone { get; set; }
        public string DriverMail { get; set; }
        public List<MealOrderVM> MenuOrders { get; set; }
    }

    public class MealOrderVM
    {
        public string MenuOrderID { get; set; }
        public string MealCateName { get; set; }
        public int EstimatedQuantity { get; set; }
        public int ActualQuantity { get; set; }
        public double Price { get; set; }
        public bool IsDraft { get; set; }
        public string MenuID { get; set; }
        public List<MenuItemVM> MenuItems { get; set; }
    }

    public class MealPriceDetailVM : MealPriceVM
    {
        public int Quantity { get; set; }
    }
}
