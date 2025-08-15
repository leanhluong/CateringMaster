using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels.FeedBackVM;
using CateringMaster_Web.ViewModels.GuestContactVM;
using CateringMaster_Web.ViewModels.JobPostingVM;
using CommonLBR.BaseCommon;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface IJobPostingService
    {
        string InsertJobPosting(UserToken userToken, CreateJobPostingVM input);
        string ListJobPostingForManage(string? TextSearch, bool? IsPublic, int PageSize, int CurrentPage, out dynamic result);
        string ListJobPostingPublic(string? TextSearch, int PageSize, int CurrentPage, out dynamic result);
        string UpdateJobPosting(JobPostingUpdateVM input);
        string ChangeStatusJobPosting(string jobPostingID, bool isPublic);
        string ViewJobPosting(string jobPostingID, out ListJobPostingPublicVM job);

    }
    public class JobPostingService : IJobPostingService
    {
        public string InsertJobPosting(UserToken userToken, CreateJobPostingVM input)
        {
            DBM dbm = new DBM();
            dbm.BeginTransac();
            var JobPostingID = Guid.NewGuid().ToString();
            bool isPublic = input.PublishDate <= DateTime.Now;
            string msg = DBM.ZBulkCopy(dbm, new[] {
            new {
                JobPostingID,
                input.Title,
                input.Department,
                input.JobDescription,
                input.JobRequirements,
                input.SalaryRange,
                input.Location,
                input.EmploymentType,
                input.PublishDate,
                input.NumberOfVacancies,
                IsPublic = isPublic,
                CreatedBy = userToken.UserID.ToString(),
                input.Url,
                CreatedDate = DateTime.Now,
                }
            }.ToDataTable(), "JobPosting");

            if (msg.Length > 0) return msg;

            dbm.CommitTransac();
            return "";
        }

        public string ListJobPostingForManage(string? TextSearch, bool? IsPublic, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_JobPosting_GetListForManage",
                new
                {
                    TextSearch,
                    IsPublic,
                    CurrentPage,
                    PageSize
                },
               out int Total, out List<ListJobPostingForMaVM> job);
            if (msg.Length > 0) return msg;
            result.Total = Total;
            result.jobs = job;
            return "";
        }

        public string ListJobPostingPublic(string? TextSearch, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_JobPosting_GetListPublic",
                new
                {
                    TextSearch,
                    CurrentPage,
                    PageSize
                },
               out int Total, out List<ListJobPostingPublicVM> job);
            if (msg.Length > 0) return msg;
            result.Total = Total;
            result.jobs = job;
            return "";
        }

        public string UpdateJobPosting(JobPostingUpdateVM input)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { input }.ToDataTable(), "JobPosting");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string ChangeStatusJobPosting(string jobPostingID, bool isPublic)
        {
            string msg = DBM.BulkMerge(new[] { new { JobPostingID = jobPostingID, IsPublic = isPublic } }.ToDataTable(), "JobPosting");
            if (msg.Length > 0) return msg;
            return "";
        }

        public string ViewJobPosting(string jobPostingID, out ListJobPostingPublicVM job)
        {
            string msg = DBM.GetOne("usp_JobPosting_GetViewJobPosting", new { jobPostingID }, out job);
            if (msg.Length > 0) return msg;
            return "";
        }
    }

}
