using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Mvc;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.Models;
using Microsoft.AspNetCore.Http;
using CateringMaster_Web.ViewModels.SupplierVM;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class IngredientController : Authentication
    {
        private readonly IIngredientService _iIngredientService;
        public IngredientController(IIngredientService iIngredientService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iIngredientService = iIngredientService;
        }

        [HttpGet("GetIngredients")]
        public Result GetIngredients(string? Name)
        {
            string msg = _iIngredientService.GetIngredients(Name, out List<IngredientVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPost("AddIngredient")]
        public Result AddIngredient([FromBody] IngredientInsertVM ingredient)
        {
            string msg = _iIngredientService.AddIngredient(userToken, ingredient, out IngredientVM result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpPost("CreateListIngredient")]
        public Result InsertListIngredient(DateTime date)
        {
            string msg = _iIngredientService.InsertListIngredient(userToken, date);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetAllIngredientListAssign")]
        public Result GetAllIngredientListAssign(int PageSize, int CurrentPage, DateTime CreateDate)
        {
            string msg = _iIngredientService.GetAllIngredientListAssign(userToken, PageSize, CurrentPage, CreateDate, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpPost("AssignSupplier")]
        public Result AssignSupplier([FromBody] IngredientAssignVM input)
        {
            string msg = _iIngredientService.AssignSupplier(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetAllIngredientList")]
        public Result GetAllIngredientList(int PageSize, int CurrentPage, DateTime RequireDate)
        {
            string msg = _iIngredientService.GetAllIngredientList(userToken, PageSize, CurrentPage, RequireDate, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("ListAddIngredientForSup")]
        public Result ListAddIngredientForSup(string? TextSearch, string SupplierID, int CurrentPage, int PageSize)
        {
            string msg = _iIngredientService.GetListIngredientsForSup(TextSearch, SupplierID, PageSize, CurrentPage, out object customer);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return customer.ToResultOk();
        }

        [HttpGet("GetListIngredientGenerate")]
        public Result GetListIngredientGenerate(int MealCateID, DateTime date, int PageSize, int CurrentPage)
        {
            string msg = _iIngredientService.GetListIngredientGenerate(userToken, MealCateID, date, PageSize, CurrentPage, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        //[HttpGet("GetListIngredient_ByListCustomer")]
        //public Result GetListIngredient_ByListCustomer(DateTime date, int PageSize, int CurrentPage)
        //{
        //    string msg = _iIngredientService.GetListIngredient_ByListCustomer(userToken, date, PageSize, CurrentPage, out object results);
        //    if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

        //    return results.ToResultOk();
        //}

        [HttpGet("GetListCusForFilter_ByHC")]
        public Result GetListCusForFilter_ByHC()
        {
            string msg = DBM.GetList("usp_Customer_GetListForFilter_ByHC", new { HeadChefID = userToken.UserID.ToString() }, out List<CustomerFilterVM> ListCustomer);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return ListCustomer.ToResultOk();
        }

        [HttpGet("GetListIngreByHC_date")]
        public Result GetListIngreByHC_date(DateTime Date)
        {
            string msg = DBM.GetList("usp_Ingredient_GetListIngreByHC_date", new { HeadChefID = userToken.UserID.ToString(), Date }, out List<IngredientVM> ListCustomer);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return ListCustomer.ToResultOk();
        }

        [HttpGet("GetListIngredient_OfEachCustomer")]
        public Result GetListIngredient_OfEachCustomer(string? CustomerID, string? IngredientID, DateTime Date)
        {
            string msg = _iIngredientService.GetListIngredient_OfEachCustomer(userToken, CustomerID, IngredientID, Date, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetList_DishIngredient")]
        public Result GetList_DishIngredient(string IngredientID, int MealCateID, DateTime Date)
        {
            string msg = _iIngredientService.GetList_DishIngredient(userToken, IngredientID, MealCateID, Date, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPost("ConfirmListIngredient")]
        public Result ConfirmListIngredient(IngredientListConfirmVM input)
        {
            string msg = _iIngredientService.ConfirmListIngredient(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "oke".ToResultOk();
        }

        [HttpGet("ListIngredient")]
        public Result ListIngredient(string? TextSearch, int CurrentPage, int PageSize)
        {
            string msg = _iIngredientService.GetList_Ingredient(TextSearch, PageSize, CurrentPage, out object ingredient);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return ingredient.ToResultOk();
        }

        [HttpGet("DetailIngredient")]
        public Result ViewIngredient(string IngredientID)
        {
            string msg = _iIngredientService.ViewIngredient(IngredientID, out IngredientVM ingredient);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return ingredient.ToResultOk();
        }


        [HttpPut("UpdateIngredient")]
        public Result UpdateIngredient(IngredientVM ingredient)
        {
            string msg = _iIngredientService.UpdateIngredient(ingredient);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }
    }
}
