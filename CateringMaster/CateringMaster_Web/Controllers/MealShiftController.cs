using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class MealShiftController : Authentication
    {
        private readonly IMealShiftService _iMealShiftService;
        public MealShiftController(IMealShiftService mealShiftService, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            _iMealShiftService = mealShiftService;
        }

        [HttpGet("GetListMealCate")]
        public Result GetListMealCate()
        {
            string msg = _iMealShiftService.GetListMealCate(out List<MealCateVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPost("AddMealShiftForCus")]
        public Result AddMealShift([FromBody] MealShiftAddVM input)
        {
            string msg = _iMealShiftService.AddMealShiftForCus(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpPost("ConfirmMealShift")]
        public Result ConfirmMealShift([FromBody] MealShiftConfirmVM input)
        {
            string msg = _iMealShiftService.ConfirmMealShift(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpGet("GetDetailMealShift")]
        public Result GetDetailMealShift(string? CustomerID)
        {
            string msg = _iMealShiftService.GetDetailMealShift(userToken, CustomerID, out MealShiftVM results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPost("UpdateMealShift")]
        public Result UpdateMealShift([FromBody] MealShiftUpdateVM input)
        {
            string msg = _iMealShiftService.UpdateMealShift(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpPost("RenewedContract")]
        public Result RenewedContract([FromBody] RenewedContractVM input)
        {
            string msg = _iMealShiftService.RenewedContract(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpPost("ConfirmRenewedContract")]
        public Result ConfirmRenewedContract([FromBody] MealShiftConfirmVM input)
        {
            string msg = _iMealShiftService.ConfirmRenewedContract(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpPost("AddMenuCateForMealShift")]
        public Result AddMenuCateForMealShift([FromBody] MenuCateForMealShiftAddVM input)
        {
            string msg = _iMealShiftService.Add_UpdateMenuCateForMealShift(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpPost("UpdateMenuCateForMealShift")]
        public Result UpdateMenuCateForMealShift([FromBody] MenuCateForMealShiftAddVM input)
        {
            string msg = _iMealShiftService.Add_UpdateMenuCateForMealShift(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OKE".ToResultOk();
        }

        [HttpGet("GetMealShiftForHeadChef")]
        public Result GetMealShiftForHeadChef(string CustomerID)
        {
            string msg = _iMealShiftService.GetMealShiftForHeadChef(userToken, CustomerID, out MealShiftForHcVM result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetMenuCateByMealShift")]
        public Result GetMenuCateByMealShift(string MealShiftID)
        {
            string msg = _iMealShiftService.GetMenuCateByMealShift(userToken, MealShiftID, out MenuForMealShiftVM result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpPost("CancelContract")]
        public Result CancelContract(string CustomerID)
        {
            string msg = _iMealShiftService.CancelContract(userToken, CustomerID);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "".ToResultOk();
        }
    }
}

