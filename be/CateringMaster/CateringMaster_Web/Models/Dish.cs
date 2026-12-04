namespace CateringMaster_Web.Models
{
    public class Dish
    {
        public string DishID { get; set; }
        public string DishName { get; set; }
        public int DishCategoryID { get; set; }
        public bool IsActive { get; set; }
        public string CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public string IngredientsID { get; set; }
    }
}
