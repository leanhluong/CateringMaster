using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.MealTypeVM;
using CommonLBR.BaseCommon;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface IMealTypeService
    {
        public string ListMealType(out List<MealTypeVM> mealtype);

    }
    public class MealTypeService : IMealTypeService
    {
        public string ListMealType(out List<MealTypeVM> mealtype)
        {
            // Gọi phương thức GetList và trả về thông điệp lỗi nếu có
            string msg = DBM.GetList("usp_MealType_GetListMealType", out mealtype);

            // Kiểm tra nếu có lỗi trong việc lấy danh sách
            if (!string.IsNullOrEmpty(msg))
            {
                return msg;
            }

            return ""; // Trả về chuỗi rỗng nếu không có lỗi
        }
    }

}
