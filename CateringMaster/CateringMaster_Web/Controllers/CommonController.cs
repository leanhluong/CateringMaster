using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class CommonController : Authentication
    {
        private readonly INotificationService _iNotificationService;
        private readonly ICommonService _iCommonService;

        public CommonController(INotificationService iNotificationService, ICommonService iCommonService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iNotificationService = iNotificationService;
            _iCommonService = iCommonService;
        }

        /// <summary>
        /// API lấy danh sách các SystemKey
        /// </summary>
        /// <param name="key"></param>
        /// <returns></returns>
        [HttpGet("GetSystemKey")]
        public Result GetSystemKey(string key)
        {
            string msg = DBM.GetList("usp_Systemkey_GetListByParent", new { ParentCode = key }, out List<SystemkeyVM> result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetNotification")]
        public Result GetNotification(int PageSize)
        {
            string msg = _iNotificationService.GetNotification(userToken, PageSize, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPut("UpdateReadNotify")]
        public Result UpdateReadNotify(string NotificationID)
        {
            string msg = _iNotificationService.UpdateReadNotify(userToken, NotificationID);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpPut("UpdateReadAllNotify")]
        public Result UpdateReadAllNotify()
        {
            string msg = _iNotificationService.UpdateReadAllNotify(userToken);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpGet("GetReport")]
        public Result GetReport(DateTime StartDate, DateTime EndDate, int CurrentPage, int PageSize, string? CustomerID)
        {
            string msg = _iCommonService.GetReport(StartDate, EndDate, CustomerID, CurrentPage, PageSize, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }
    }
}
