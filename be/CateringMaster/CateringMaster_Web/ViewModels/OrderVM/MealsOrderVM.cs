namespace CateringMaster_Web.ViewModels
{
    public class MealsOrderVM
    {
        public string MealID { get; set; }
        public int MealTypeID { get; set; }
        public string MealTypeName { get; set; }
        public string TimeBegin { get; set; }
        public string TimeEnd { get; set; }
        public List<MealPriceVM> MealPrice { get; set; }
    }

    public class MealPriceVM
    {
        public string MealPriceID { get; set; }
        public double Price { get; set; }
    }
}
