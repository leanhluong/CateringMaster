using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.FeedBackVM;
using CommonLBR.BaseCommon;
using MimeKit;
using System.Diagnostics;
using System.Dynamic;
using System.Net;
using MailKit.Net.Smtp;
using MimeKit.Text;
using System.Net.Mail;
using System.Reflection;

namespace CateringMaster_Web.Services
{
    public interface IFeedbackService
    {
        public string InsertFeedBack(UserToken userToken, CreateFeedBackVM feedback);
        public string ListFeedBack(string TextSearch, string FeedbackID, int status, int PageSize, int CurrentPage, out dynamic result);
        public string ListFeedBackForCus(string TextSearch, string FeedbackID, int status, string RepresentID, int PageSize, int CurrentPage, out dynamic result);
        public string ProcessNote(string FeedbackID, ProcessNoteVM process);
        public string DeleteFeedback(string feedbackID);


    }
    public class FeedbackService : IFeedbackService
    {
        static string TEMPLATE_CREATE_FEEDBACK = Path.Combine(Path.GetDirectoryName(Assembly.GetEntryAssembly().Location), "Resources", "TemplateEmail", "SendNewResponseNotification.html");

        private readonly IConfiguration _configuration;
        private readonly IEmailService _iEmailService;

        public FeedbackService(IConfiguration configuration, IEmailService iEmailService)
        {
            _configuration = configuration;
            _iEmailService = iEmailService;
        }


        public string InsertFeedBack(UserToken userToken, CreateFeedBackVM feedback)
        {
            DBM dbm = new DBM();
            dbm.BeginTransac();
            var FeedbackID = Guid.NewGuid().ToString();

            // Fetch CustomerID
            string customerID = CustomerID(userToken);

            string msg = DBM.ZBulkCopy(dbm, new[] {
            new {
                FeedbackID,
                CustomerID = customerID,
                feedback.Title,
                feedback.Content,
                Status = 1,
                CreatedDate = DateTime.Now,
                Urls = string.Join("()", feedback.File),
            } }.ToDataTable(), "Feedback");

            if (msg.Length > 0) return msg;

            dbm.CommitTransac();
            ViewUserVM user = ViewUser(customerID, out msg);
            var sendMail = new EmailSendInputModel
            {
                To = _configuration["EmailSettings:ToEmail"],
                Subject = "Đã có một phản hồi mới vào hệ thống An Anh Catering",
                Body = Common.RenderAsync(TEMPLATE_CREATE_FEEDBACK, new { Company = user.CompanyName, feedback.Title, feedback.Content, Date = DateTime.Now }),
            };

            msg = _iEmailService.SendEmail(sendMail);
            if (msg.Length > 0) return msg;
            return "";
        }

        public string CustomerID(UserToken userToken)
        {
            string msg = DBM.GetOne("usp_FeedBack_CustomerID", new { userToken.UserID }, out ViewCustomerID CustomerID);
            if (msg.Length > 0) return msg;
            return string.IsNullOrEmpty(msg) ? CustomerID?.CustomerID : null;
        }

        public ViewUserVM ViewUser(string CustomerID, out string msg)
        {
            msg = DBM.GetOne("usp_FeedBack_ViewUser", new { CustomerID }, out ViewUserVM user);
            return user;
        }


        public string ListFeedBack(string TextSearch, string FeedbackID, int status, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = DBM.GetList("usp_FeedBack_GetListFeedBack",
                new
                {
                    TextSearch,
                    status,
                    FeedbackID
                },
                out List<ListFeedBackVM> feedback);

            result.Total = feedback?.Count();
            result.customers = Common.Paging(feedback, PageSize, CurrentPage);

            return "";
        }

        public string ListFeedBackForCus(string TextSearch, string FeedbackID, int status, string RepresentID, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = DBM.GetList("usp_FeedBack_GetListFeedBackForCus",
                new
                {
                    TextSearch,
                    RepresentID,
                    FeedbackID,
                    status
                },
                out List<ListFeedBackForCusVM> feedback);

            result.Total = feedback?.Count();
            result.customers = Common.Paging(feedback, PageSize, CurrentPage);

            return "";
        }


        public string ProcessNote(string FeedbackID, ProcessNoteVM process)
        {
            if (!string.IsNullOrEmpty(FeedbackID))
            {
                process.FeedbackID = FeedbackID;
            }
            string msg = DBM.ZBulkMerge(new DBM(), new[] { process }.ToDataTable(), "Feedback");
            if (msg.Length > 0) return msg;
            return "";
        }

        public string DeleteFeedback(string feedbackID)
        {
            string msg = DBM.ZBulkMerge(new DBM(), new[] { new { FeedbackID = feedbackID, IsDelete = true, Status = 3 } }.ToDataTable(), "Feedback");

            if (msg.Length > 0) return msg;
            return "";
        }



    }
}
