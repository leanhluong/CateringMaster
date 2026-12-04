
using CateringMaster_Web.Models;
using CommonLBR.BaseCommon;
using System.Drawing.Printing;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface IDishService
    {
        string AddNewDish(UserToken userToken, DishAddVM input);
        string GetDetailDish(UserToken userToken, string dishID, out dynamic results);
        string GetListDish(UserToken userToken, string? textSearch, string? categoryID, bool? isActive, int pageSize, int currentPage, out dynamic results);
        string GetListDishCategory(out List<DishCategoryVM> results);
        string UpdateDish(UserToken userToken, DishUpdateVM input);
        string UpdateStatusDish(UserToken userToken, string dishID);
    }
    public class DishService : IDishService
    {
        public string AddNewDish(UserToken userToken, DishAddVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Dish_GetDish", new { Name = input.DishName }, out Dish dish);
                if (msg.Length > 0) return msg;
                if (dish != null)
                {
                    if (!dish.IsActive)
                    {
                        msg = DBM.BulkMerge(new[] { new { dish.DishID, IsActive = true } }.ToDataTable(), "Dish");
                        if (msg.Length > 0) return msg;
                    }
                    return "Món ăn đã tồn tại.".ToMessageForUser();
                }

                var DishID = Guid.NewGuid().ToString();
                var dbm = new DBM();

                dbm.BeginTransac();

                msg = DBM.ZBulkCopy(dbm, new[] { new {
                    DishID,
                    input.DishName,
                    input.ImageUrl,
                    DishCategoryID = input.CategoryID,
                    IsActive = true,
                    CreatedBy = userToken.UserID.ToString(),
                    CreatedDate = DateTime.Now,
                } }.ToDataTable(), "Dish");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkCopy(dbm, input.Ingredients.Select(a => new { DishID, a.IngredientID, a.Quantity, a.Unit }).ToList().ToDataTable(), "p_Dish_Ingredient");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetDetailDish(UserToken userToken, string DishID, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = DBM.GetOne("usp_Dish_GetDishByID", new { DishID }, out DishDetailVM dish);
                if (msg.Length > 0) return msg;
                if (dish == null) return "Món ăn không tồn tại.".ToMessageForUser();

                msg = DBM.GetList("usp_DishIngredient_GetListByDishID", new { DishID }, out List<DishItemVM>  dishList);
                if (msg.Length > 0) return msg;
                dish.Ingredients = dishList;

                results = dish;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetListDish(UserToken userToken, string? textSearch, string? categoryID, bool? isActive, int pageSize, int currentPage, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = Common.Paging("usp_Dish_GetList", new
                {
                    textSearch,
                    categoryID,
                    isActive,
                    pageSize,
                    currentPage,
                }, out int Total, out List<DishListVM> list);
                if (msg.Length > 0) return msg;

                results.Total = Total;
                results.Dishs = list;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetListDishCategory(out List<DishCategoryVM> results)
        {
            string msg = DBM.GetList("usp_DishCategory_GetList", out results);
            if (msg.Length > 0) return msg;

            return "";
        }

        public string UpdateDish(UserToken userToken, DishUpdateVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Dish_GetDishByID", new { input.DishID }, out Dish dish);
                if (msg.Length > 0) return msg;
                if (dish == null) return "Món ăn không tồn tại.".ToMessageForUser();

                var dbm = new DBM();

                dbm.BeginTransac();

                msg = DBM.ZBulkMerge(dbm, new[] { new {
                    input.DishID,
                    input.DishName,
                    input.ImageUrl,
                    input.DishPrice,
                    input.DishCategoryID,
                } }.ToDataTable(), "Dish");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }
                
                msg = DBM.ZBulkDelete(dbm, dish.IngredientsID?.Split(";").Select(a => new { ID = a }).ToList().ToDataTable(), "p_Dish_Ingredient");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkCopy(dbm, input.Ingredients.Select(a => new { input.DishID, a.IngredientID, a.Quantity, a.Unit }).ToList().ToDataTable(), "p_Dish_Ingredient");
                if (msg.Length > 0) { 
                    dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string UpdateStatusDish(UserToken userToken, string dishID)
        {
            string msg = DBM.ExecStore("usp_Dish_UpdateStatus", new { dishID });
            if (msg.Length > 0) return msg;

            return "";
        }
    }
}
