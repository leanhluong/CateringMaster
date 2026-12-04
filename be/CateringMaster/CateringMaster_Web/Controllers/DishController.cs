using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Drawing.Printing;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class DishController : Authentication
    {
        private readonly IDishService _iDishService;
        private readonly IIngredientService _iIngredientService;
        public DishController(IDishService iDishService, IIngredientService iIngredientService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iDishService = iDishService;
            _iIngredientService = iIngredientService;
        }

        [HttpGet("GetListDishCategory")]
        public Result GetListDishCategory()
        {
            string msg = _iDishService.GetListDishCategory(out List<DishCategoryVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetListIngredient")]
        public Result GetListIngredient(string? name)
        {
            string msg = _iIngredientService.GetIngredients(name, out List<IngredientVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }


        [HttpPost("AddNewDish")]
        public Result AddNewDish([FromBody] DishAddVM input)
        {
            string msg = _iDishService.AddNewDish(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetListDish")]
        public Result GetListDish(string? TextSearch, string? CategoryID, bool? IsActive, int PageSize, int CurrentPage)
        {
            string msg = _iDishService.GetListDish(userToken, TextSearch, CategoryID, IsActive, PageSize, CurrentPage, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetDetailDish")]
        public Result GetDetailDish(string DishID)
        {
            string msg = _iDishService.GetDetailDish(userToken, DishID, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPut("UpdateStatusDish")]
        public Result UpdateStatusDish(string DishID)
        {
            string msg = _iDishService.UpdateStatusDish(userToken, DishID);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpPut("UpdateDish")]
        public Result UpdateDish([FromBody] DishUpdateVM input)
        {
            string msg = _iDishService.UpdateDish(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }
    }
}
