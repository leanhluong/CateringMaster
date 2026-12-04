using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels
{
    public class IngredientAssignVM
    {
        public string DailyIngredientListID { get; set; }
        public string SupplierID { get; set; }
        [Range(0.01, double.MaxValue, ErrorMessage = "Giá phải lớn hơn 0.")]
        public double Price { get; set; }
    }
}
