using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.SupplierVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Drawing.Printing;
using System.Dynamic;
using System.Net.NetworkInformation;

namespace CateringMaster_Web.Services
{
    public interface IIngredientService
    {
        string AddIngredient(UserToken userToken, IngredientInsertVM ingredient, out IngredientVM result);
        string AssignSupplier(UserToken userToken, IngredientAssignVM input);
        string GetAllIngredientList(UserToken userToken, int pageSize, int currentPage, DateTime requireDate, out dynamic result);
        string GetAllIngredientListAssign(UserToken userToken, int pageSize, int currentPage, DateTime CreateDate, out dynamic result);
        string GetIngredients(string? name, out List<IngredientVM> results);
        string InsertListIngredient(UserToken userToken, DateTime date);
        string GetListIngredientsForSup(string? TextSearch, string SupplierID, int PageSize, int CurrentPage, out dynamic result);
        string GetListIngredientGenerate(UserToken userToken, int MealCateID, DateTime date, int PageSize, int CurrentPage, out dynamic results);
        string GetListIngredient_ByListCustomer(UserToken userToken, DateTime date, int pageSize, int currentPage, out dynamic results);
        string GetListIngredient_OfEachCustomer(UserToken userToken, string? CustomerID, string? IngredientID, DateTime date, out dynamic results);
        string GetList_DishIngredient(UserToken userToken, string ingredientID, int MealCateID, DateTime date, out dynamic results);
        string ConfirmListIngredient(UserToken userToken, IngredientListConfirmVM input);
        string GetList_Ingredient(string? TextSearch, int PageSize, int CurrentPage, out dynamic result);
        string ViewIngredient(string IngredientID, out IngredientVM ingredient);
        string UpdateIngredient(IngredientVM ingredient);
    }

    public class IngredientService : IIngredientService
    {
        public string AddIngredient(UserToken userToken, IngredientInsertVM ingredient, out IngredientVM result)
        {
            result = new IngredientVM();
            try
            {
                result = new IngredientVM();
                string msg = GetIngredients(ingredient.IngredientName, out List<IngredientVM> ingredients);
                if (msg.Length > 0) return msg;

                if (ingredients.Where(a => a.IngredientName.Equals(ingredient.IngredientName)).ToList().Count > 0)
                {
                    result = ingredients.First();
                }
                else
                {
                    result = new IngredientVM { IngredientID = Guid.NewGuid().ToString(), IngredientName = ingredient.IngredientName, Unit = ingredient.Unit };
                    msg = DBM.BulkCopy(new[] { new { result.IngredientID, result.IngredientName, result.Unit, CreatedBy = userToken.UserID.ToString() } }.ToDataTable(), "Ingredient");
                    if (msg.Length > 0) return msg;
                }
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string AssignSupplier(UserToken userToken, IngredientAssignVM input)
        {
            try
            {
                var listDailyIngredientID = input.DailyIngredientListID.Split(';');
                var IngredientOrderID = Guid.NewGuid().ToString();

                string msg = DBM.BulkCopy(new[] {new
                {
                    IngredientOrderID,
                    input.Price,
                    input.SupplierID,
                    Status = 1,
                    CreatedDate = DateTime.Now,
                    CreatedBy = userToken.UserID.ToString()
                } }.ToDataTable(), "IngredientOrder");

                msg = DBM.BulkMerge(listDailyIngredientID.Select(a => new
                {
                    ID = a,
                    IngredientOrderID
                }).ToList().ToDataTable(), "DailyIngredientList");
                if (msg.Length > 0) return msg;


                if (msg.Length > 0) return msg;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetAllIngredientList(UserToken userToken, int pageSize, int currentPage, DateTime requireDate, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {
                string msg = DBM.GetList("usp_Ingredient_GetAllIngredientList", new { RequireDate = requireDate }, out List<IngredientListVM> ingredients);
                if (msg.Length > 0) return msg;

                result.Total = ingredients?.Count;
                result.Ingredients = Common.Paging(ingredients, pageSize, currentPage);

            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetAllIngredientListAssign(UserToken userToken, int pageSize, int currentPage, DateTime CreateDate, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {
                string msg = DBM.GetList("usp_Ingredient_GetAllIngredientListAssign", new { CreateDate },
                out List<IngredientListAssignVM> ingredients);
                if (msg.Length > 0) return msg;

                result.Total = ingredients?.Count;
                result.Ingredients = Common.Paging(ingredients, pageSize, currentPage);
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetIngredients(string? name, out List<IngredientVM> results)
        {
            string msg = DBM.GetList("usp_Ingredient_GetList", new { name }, out results);
            if (msg.Length > 0) return msg;

            return "";
        }

        public string InsertListIngredient(UserToken userToken, DateTime date)
        {
            string msg = "";
            try
            {
                msg = DBM.ExecStore("usp_DailyIngredientList_Insert", new { HeadChefID = userToken.UserID.ToString(), RequireDate = date });
                if (msg.Length > 0) return msg;

                //msg = DBM.BulkCopy(input.IngredientListConfirmVM.Where(a => a != null).Select(a => new
                //{
                //    ID = Guid.NewGuid().ToString(),
                //    IngredientID = a.IngredientID.ToString(),
                //    HeafChefID = userToken.UserID.ToString(),
                //    input.RequireDate,
                //    a.Quantity,
                //    CreatedDate = DateTime.Now
                //}).ToList().ToDataTable(), "DailyIngredientList");
                //if (msg.Length > 0) return msg;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return msg;
        }

        public string GetListIngredientsForSup(string? TextSearch, string SupplierID, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_Ingredient_GetListForSupplier",
                new
                {
                    TextSearch,
                    SupplierID,
                    CurrentPage,
                    PageSize
                },
               out int Total, out List<IngredientVM> Ingredient);
            if (msg.Length > 0) return msg;
            result.Total = Total;
            result.Ingredient = Ingredient;
            return "";
        }

        public string GetListIngredientGenerate(UserToken userToken, int MealCateID, DateTime date, int PageSize, int CurrentPage, out dynamic results)
        {
            results = new ExpandoObject();
            int Total = 0;
            List<IngredientListGenVM> listIngredient = new List<IngredientListGenVM>();
            string msg = "";
            try
            {
                if (MealCateID == 0)
                {
                    msg = Common.Paging("usp_ListIngredient_GetListDaily", new
                    {
                        HeadchefID = userToken.UserID,
                        date,
                        PageSize,
                        CurrentPage
                    }, out Total, out listIngredient);
                    if (msg.Length > 0) return msg;
                }


                if (Total == 0)
                {
                    msg = Common.Paging("usp_ListIngredient_GetListGenerate", new
                    {
                        HeadchefID = userToken.UserID,
                        MealCateID,
                        date,
                        PageSize,
                        CurrentPage
                    }, out Total, out listIngredient);
                    if (msg.Length > 0) return msg;
                    results.Status = 1;
                }
                else
                {
                    results.Status = 2;
                }

                results.ListIngredientGenerate = listIngredient;
                results.Total = Total;
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }

        public string GetListIngredient_ByListCustomer(UserToken userToken, DateTime date, int pageSize, int currentPage, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = Common.Paging("usp_ListIngredient_GetListByListCustomer", new
                {
                    HeadchefID = userToken.UserID,
                    date,
                    pageSize,
                    currentPage
                }, out int Total, out List<IngreListOfListCus> listIngredient);
                if (msg.Length > 0) return msg;

                results.ListCustomer = listIngredient.Select(a => new { a.CustomerID, a.CompanyName }).Distinct().ToList();
                results.ListIngredient = listIngredient.Select(a => new
                {
                    a.IngredientID,
                    a.IngredientName,
                    Quantity = new
                    {
                        a.CustomerID,
                        Quantity = a.Quantity + " " + a.Unit,
                    }
                });
                results.Total = Total;
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }

        public string GetListIngredient_OfEachCustomer(UserToken userToken, string? CustomerID, string? IngredientID, DateTime date, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = DBM.GetList("usp_ListIngredient_GetListForEachCustomer", new
                {
                    //HeadchefID = userToken.UserID,
                    CustomerID,
                    IngredientID,
                    date
                }, out List<IngreListForCus> listIngredient);
                if (msg.Length > 0) return msg;

                var groupIngreSynth = listIngredient.GroupBy(a => new { a.IngredientID, a.IngredientName });
                results.ListIngredientSynthetic = groupIngreSynth.Select(a => new { a.Key.IngredientID, a.Key.IngredientName, Quantity = a.Sum(x => x.Quantity)/1000 + " kg"});

                var groupIngre = listIngredient.GroupBy(a => new { a.DishID, a.DishName });
                results.ListDish = groupIngre.Select(a => new
                {
                    a.Key.DishID,
                    a.Key.DishName,
                    a.First().Notes,
                    Ingredients = a.Take(a.Count()).Select(x => new
                    {
                        x.IngredientID,
                        x.IngredientName,
                        Quantity = x.Quantity/1000 + " kg",
                    })
                });
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }

        public string GetList_DishIngredient(UserToken userToken, string ingredientID, int MealCateID, DateTime date, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = DBM.GetList("usp_ListIngredient_GetList_DishIngredient", new
                {
                    HeadchefID = userToken.UserID,
                    ingredientID,
                    MealCateID,
                    date,
                }, out List<ListDishIngredient> list);
                if (msg.Length > 0) return msg;

                var lstGroup = list.GroupBy(a => new { a.DishID, a.DishName }).ToList();

                results.ListDish = lstGroup.Select(a => new
                {
                    a.Key.DishID,
                    a.Key.DishName,
                    QuantitySynthetic = a.Sum(x => x.Quantity)/1000,
                    Customers = a.Take(a.Count()).Select(x => new
                    {
                        x.CompanyName,
                        MealShif = $"{x.EstimatedQuantity} suất - {x.Price}VND",
                        Quantitative = x.Quantitative + " " + x.Unit,
                        Quantity = $"{x.Quantity / 1000} kg"
                    })
                });
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }
        public string ConfirmListIngredient(UserToken userToken, IngredientListConfirmVM input)
        {
            try
            {
                string msg = "";
                if (input.IsEnough)
                {
                    msg = DBM.BulkMerge(new[] { new { input.IngredientOrderID, Status = 2 } }.ToDataTable(), "IngredientOrder");
                    if (msg.Length > 0) return msg;
                }
                else
                {
                    msg = DBM.BulkMerge(new[] { new { input.IngredientOrderID, Status = 3, input.Notes, input.QuantityMissing } }.ToDataTable(), "IngredientOrder");
                    if (msg.Length > 0) return msg;
                }
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }
        public string GetList_Ingredient(string? TextSearch, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_Ingredient_GetListIngredient",
                new
                {
                    TextSearch,
                    CurrentPage,
                    PageSize
                },
               out int Total, out List<IngredientVM> Ingredient);
            if (msg.Length > 0) return msg;

            result.Total = Total;
            result.ingredients = Ingredient;
            return "";
        }

        public string ViewIngredient(string IngredientID, out IngredientVM ingredient)
        {
            string msg = DBM.GetOne("usp_Ingredient_GetViewIngredient", new { IngredientID }, out ingredient);
            if (msg.Length > 0) return msg;
            return "";
        }

        public string UpdateIngredient(IngredientVM ingredient)
        {
            string msg = DBM.ZBulkMerge(new DBM(), new[] { ingredient }.ToDataTable(), "Ingredient");

            if (msg.Length > 0) return msg;
            return "";

        }
    }
}
