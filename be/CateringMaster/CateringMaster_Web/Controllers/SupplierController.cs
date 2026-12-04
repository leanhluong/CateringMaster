using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.SupplierVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class SupplierController : Authentication
    {
        private readonly ISupplierService iSupplierService;

        public SupplierController(ISupplierService _iSupplierService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            iSupplierService = _iSupplierService;
        }

        [HttpPost("CreateSupllier")]
        public Result CreateSupllier([FromBody] SupplierAddVM input)
        {
            string msg = iSupplierService.CreateSupllier(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "".ToResultOk();
        }

        [HttpGet("GetListSupplier")]
        public Result GetListSupplier(string? TextSearch, bool? IsActive, int CurrentPage, int PageSize)
        {
            string msg = iSupplierService.GetListSupplier(userToken, IsActive, PageSize, CurrentPage, TextSearch, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return results.ToResultOk();
        }

        [HttpGet("GetListSupplierForAssign")]
        public Result GetListSupplierForAssign(string? TextSearch)
        {
            string msg = iSupplierService.GetListSupplierForAssign(userToken, TextSearch, out List<SupplierAssignListVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPut("UpdateSupplier")]
        public Result UpdateSupplier(SupplierUpdate input)
        {
            string msg = iSupplierService.UpdateSupplier(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("AddIngredientForSupplier")]
        public Result AddIngredientForSupplier([FromBody] AddIngredientForSupplierVM input)
        {
            string msg = iSupplierService.AddIngredientForSupplier(input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Add success!".ToResultOk();
        }

        [HttpPut("UpdateStatus")]
        public Result UpdateStatus(string SupplierID, bool IsActive)
        {
            string msg = iSupplierService.UpdateStatus(SupplierID, IsActive);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "UpdateStatus Success!".ToResultOk();
        }

    }
}
