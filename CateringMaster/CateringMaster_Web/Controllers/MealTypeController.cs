using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.MealTypeVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MealTypeController : Authentication
    {
        private readonly IMealTypeService _iMealTypeService;
        public MealTypeController(IMealTypeService iMealTypeService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iMealTypeService = iMealTypeService;
        }

        [HttpGet("ListMealType")]
        public Result ListMealType()
        {
            string msg = _iMealTypeService.ListMealType(out List<MealTypeVM> results);
            if (msg.Length > 0) Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }
    }
}
