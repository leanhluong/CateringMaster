using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.GuestContactVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GuestContactController : Authentication
    {
        private readonly IGuestContactService _iGuestContactService;
        public GuestContactController(IGuestContactService iGuestContactService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iGuestContactService = iGuestContactService;
        }

        [HttpGet("ListGuest")]
        [AuthenPermission]
        public Result ListGuest(string? TextSearch, int CurrentPage, int PageSize, int Status)
        {
            string msg = _iGuestContactService.ListGuest(TextSearch, PageSize, CurrentPage, Status, out object guest);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return guest.ToResultOk();
        }


        [HttpPost("InsertGuestContact")]
        [AllowAnonymous]
        public Result InsertGuestContact([FromBody] CreateGuestContactVM input)
        {
            string msg = _iGuestContactService.InsertGuestContact(input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Create new Guest Contact successfull".ToMessageForUser().ToResultOk();
        }

        [HttpPut("ConfirmContract")]
        public Result ConfirmContract(string GuestContactID, ConfirmGuestVm guest)
        {
            string msg = _iGuestContactService.ConfirmGuest(GuestContactID, guest);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpPost("InsertGuestJob")]
        [AllowAnonymous]
        public Result InsertGuestJob(string JobPostingID, [FromBody] CreateGuestJobVM input)
        {
            string msg = _iGuestContactService.InsertGuestJob(JobPostingID, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Create new Guest job successfull".ToMessageForUser().ToResultOk();
        }

        [HttpGet("ListGuestJob")]
        [AuthenPermission]
        public Result ListGuestJob(string? TextSearch, string JobPostingID, int CurrentPage, int PageSize, int Status)
        {
            string msg = _iGuestContactService.ListGuestJob(TextSearch, JobPostingID, PageSize, CurrentPage, Status, out object guestJob);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return guestJob.ToResultOk();
        }


    }
}
