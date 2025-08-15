using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.FeedBackVM;
using CateringMaster_Web.ViewModels.GuestContactVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class FeedBackController : Authentication
    {
        private readonly IFeedbackService _iFeedbackService;
        public FeedBackController(IFeedbackService iFeedbackService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iFeedbackService = iFeedbackService;
        }

        [HttpPost("InsertFeedBack")]
        public Result InsertContract([FromBody] CreateFeedBackVM input)
        {
            string msg = _iFeedbackService.InsertFeedBack(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Create new feedback successfull".ToMessageForUser().ToResultOk();
        }

        [HttpGet("ListFeedbackForManager")]
        public Result ListFeedback(string? TextSearch, string? FeedbackID, int status, int PageSize, int CurrentPage)
        {
            string msg = _iFeedbackService.ListFeedBack(TextSearch, FeedbackID, status, PageSize, CurrentPage, out object feedback);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return feedback.ToResultOk();
        }

        [HttpGet("ListFeedbackForCus")]
        public Result ListFeedBackForCus(string? TextSearch, string? FeedbackID, int status, int PageSize, int CurrentPage)
        {
            string msg = _iFeedbackService.ListFeedBackForCus(TextSearch, FeedbackID, status, userToken.UserID.ToString(), PageSize, CurrentPage, out object feedback);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return feedback.ToResultOk();
        }


        [HttpPut("ProcessNote")]
        public Result ProcessNote(string FeedbackID, ProcessNoteVM process)
        {
            string msg = _iFeedbackService.ProcessNote(FeedbackID, process);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpDelete("DeleteFeedback")]
        public Result DeleteFeedback(string FeedbackID)
        {
            string msg = _iFeedbackService.DeleteFeedback(FeedbackID);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }
    }
}
