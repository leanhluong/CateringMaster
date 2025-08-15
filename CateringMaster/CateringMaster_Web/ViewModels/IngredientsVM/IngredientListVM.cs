namespace CateringMaster_Web.ViewModels
{
    public class IngredientListAssignVM
    {
        public string IngredientOrderID { get; set; }
        public string DailyIngredientListID { get; set; }
        public string IngredientID { get; set; }
        public string IngredientName { get; set; }
        public DateTime RequireDate { get; set; }
        public double Quantity { get; set; }
        public string QuantityStrList
        {
            set
            {
                var lst = value.Split(';');
                QuantityList = lst.Select(a => Double.Parse(a)).ToList();
                Quantity = QuantityList.Sum()/1000;
            }
        }
        public List<double> QuantityList { get; set; }
        public double QuantityMissing { get; set; }
        public string Unit { get; set; }
        public double Price { get; set; } = 0;
        public double Total { get => Price * Quantity; }
        public int Status { get; set; }
        public string SupplierID { get; set; }
    }

    public class IngredientListVM : IngredientListAssignVM
    {
        public string SupplierID { get; set; }
        public string SupplierName { get; set; }
    }
}
