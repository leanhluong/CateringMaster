using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.JobPostingVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class JobPostingController : Authentication
    {
        private readonly IJobPostingService _iJobPostingService;

        public JobPostingController(IJobPostingService iJobPostingService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iJobPostingService = iJobPostingService;
        }

        [HttpPost("CreateJobPosting")]
        [AllowAnonymous]
        public Result CreateJobPosting([FromBody] CreateJobPostingVM request)
        {
            string msg = _iJobPostingService.InsertJobPosting(userToken, request);
            if (msg.Length > 0)
                return Log.ProcessError(msg).ToResultError();

            return "Create new Job Posting successful".ToMessageForUser().ToResultOk();
        }

        [HttpGet("ListJobPostingForManage")]
        [AuthenPermission]
        public Result ListJobPostingForManage(string? TextSearch, bool? IsPublic, int CurrentPage, int PageSize)
        {
            string msg = _iJobPostingService.ListJobPostingForManage(TextSearch, IsPublic, PageSize, CurrentPage, out object job);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return job.ToResultOk();
        }

        [HttpGet("ListJobPostingPublic")]
        [AllowAnonymous]
        public Result ListJobPostingPublic(string? TextSearch, int CurrentPage, int PageSize)
        {
            string msg = _iJobPostingService.ListJobPostingPublic(TextSearch, PageSize, CurrentPage, out object job);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return job.ToResultOk();
        }

        [HttpPut("UpdateJobPosting")]
        [AuthenPermission]
        public Result UpdateJobPosting(JobPostingUpdateVM request)
        {
            string msg = _iJobPostingService.UpdateJobPosting(request);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpPut("ChangeStatusJobPosting")]
        [AuthenPermission]
        public Result ChangeStatusPost(string jobPostingID, bool IsPublic)
        {
            string msg = _iJobPostingService.ChangeStatusJobPosting(jobPostingID, IsPublic);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "OK".ToResultOk();
        }

        [HttpGet("ViewJobPosting")]
        [AllowAnonymous]
        public Result ViewJobPosting(string jobPostingID)
        {
            string msg = _iJobPostingService.ViewJobPosting(jobPostingID, out ListJobPostingPublicVM job);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return job.ToResultOk();
        }

    }
}
