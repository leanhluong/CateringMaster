using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.CustomerVM;
using CateringMaster_Web.ViewModels.FeedBackVM;
using CateringMaster_Web.ViewModels.MenuVM;
using CommonLBR.BaseCommon;
using System.Dynamic;
using System.Net.Mail;
using System.Net;
using CateringMaster_Web.Constant;
using MailKit;
using System.Reflection;
using CateringMaster_Web.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace CateringMaster_Web.Services
{
    public interface ICustomerService
    {
        public string InsertCustomer(CustomerAddModel customer);
        public string ListCustomer(string? TextSearch, string? HeadChef, bool? IsActive, int PageSize, int CurrentPage, out dynamic result);
        public string ViewCustomer(string CustomerId, out Customer customer);
        public string UpdateCustomer(CustomerModelEdit customer);
        public string AssignChef(AssignChef chef);
        public string UpdateStatus(UserToken userToken, CancelCusVM cancelCus);
    }
    public class CustomerService : ICustomerService
    {
        static string TEMPLATE_CREATE_ACCOUNT = Path.Combine(Path.GetDirectoryName(Assembly.GetEntryAssembly().Location), "Resources", "TemplateEmail", "SendAccount.html");

        private readonly IEmailService _iEmailService;
        private readonly INotificationService _iNotificationService;
        private readonly ITranslationService _iTranslationService;
        private readonly IHubContext<ServerHub> _hubContext;
        public CustomerService(IEmailService iEmailService, INotificationService iNotificationService, ITranslationService iTranslationService, IHubContext<ServerHub> hubContext)
        {
            _iEmailService = iEmailService;
            _iNotificationService = iNotificationService;
            _iTranslationService = iTranslationService;
            _hubContext = hubContext;
        }

        public string InsertCustomer(CustomerAddModel customer)
        {
            var CustomerID = Guid.NewGuid().ToString();

            string password = Common.GeneratePassword();
            string msg = Converter.StringToMD5(password, out string passwordEncryption);
            if (msg.Length > 0) return msg;

            //msg = DBM.GetOne("usp_Customer_CheckExistCustomer", new { customer.Taxcode }, out object checkExist1);
            msg = DBM.GetList("usp_Customer_CheckExistCustomer", new { customer.Taxcode, customer.Email }, new List<string> { "@Total" }, out List<Object> ltTotal, out List<Object> checkExist1);
            if (!string.IsNullOrEmpty(msg)) return msg;
            if (checkExist1[0].ToNumber(0) > 0) return "Customer already exists!".ToMessageForUser();

            var dbm = new DBM();
            dbm.BeginTransac();

            // Bulk insert user data
            msg = DBM.ZBulkCopy(dbm, new[] {
                new {
                    UserID = CustomerID,
                    Password = passwordEncryption,
                    customer.Email,
                    CreateDate = DateTime.Now,
                    RoleID = 2,
                    IsActive = false,
                    IsFirstLogin = true
                }
            }.ToDataTable(), "user");
            if (msg.Contains("Violation of UNIQUE KEY")) { dbm.RollBackTransac(); return "Email đã được sử dụng, vui lòng nhập email khác".ToMessageForUser(); }
            if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

            // Create a new CustomerID
            var num = ltTotal[0].ToNumber(0);
            do
            {
                num += 1;
                msg = DBM.ZBulkCopy(dbm, new[] {
                new {
                    CustomerID,
                    customer.CompanyName,
                    CustomerCode = $"KH{num.ToString("D3")}",
                    customer.Email,
                    customer.PhoneNumber,
                    customer.Address,
                    RepresentID = CustomerID,
                    IsActive = true,
                    customer.Taxcode,
                    customer.Img,
                } }.ToDataTable(), "Customer");
            }
            while (msg.Contains("Violation of UNIQUE KEY"));
            if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

            dbm.CommitTransac();

            var sendMail = new EmailSendInputModel
            {
                To = customer.Email,
                Subject = "Thông tin tài khoản đăng nhập vào hệ thống An Anh Catering",
                Body = Common.RenderAsync(TEMPLATE_CREATE_ACCOUNT, new { customer.Email, Password = password }),
            };
            // Send Account to Email
            msg = _iEmailService.SendEmail(sendMail);
            if (msg.Length > 0) return msg;

            return "";
        }

        public string ListCustomer(string? TextSearch, string? HeadChef, bool? IsActive, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_Customer_GetListCustomer",
                new
                {
                    TextSearch,
                    HeadChef,
                    IsActive,
                    CurrentPage,
                    PageSize
                },
               out int Total, out List<Customer> customer);
            if (msg.Length > 0) return msg;

            //foreach (var cus in customer)
            //{
            //    cus.CompanyName = _iTranslationService.TranslateText(cus.CompanyName);
            //    cus.Address = _iTranslationService.TranslateText(cus.Address);
            //}
            result.Total = Total;
            result.customers = customer;
            return "";
        }



        public string ViewCustomer(string CustomerId, out Customer customer)
        {
            string msg = DBM.GetOne("usp_Customer_GetViewCustomer", new { CustomerId }, out customer);
            if (msg.Length > 0) return msg;
            return "";
        }

        public string UpdateCustomer(CustomerModelEdit customer)
        {
            string msg = DBM.ZBulkMerge(new DBM(), new[] { customer }.ToDataTable(), "Customer");

            if (msg.Length > 0) return msg;
            return "";

        }

        public string AssignChef(AssignChef chef)
        {
            string msg = DBM.ZBulkMerge(new DBM(), new[] { chef }.ToDataTable(), "Customer");
            if (msg.Length > 0) return msg;

            msg = ViewCustomer(chef.CustomerID, out Customer customer);
            if (msg.Length > 0) return msg;

            // Add Notifications
            _iNotificationService.AddNotification(new NotificationAddVM
            {
                UserID = new List<string> { chef.HeadChefID },
                Title = "Khách hàng mới",
                Content = $"Khách hàng '{customer.CompanyName}', mã là {customer.CustomerCode} đã được giao cho bạn phụ trách, vui lòng kiểm tra và thực hiện các bước cần thiết.",
                RedirectUrl = "",
                Type = 1
            });

            _hubContext.Clients.All.SendAsync("UpdateListCusForHC", chef.HeadChefID);
            return "";
        }

        public string UpdateStatus(UserToken userToken, CancelCusVM cancelCus)
        {
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetCurrentContract", new { cancelCus.CustomerID }, out Contract contract);
                if (msg.Length > 0) return msg;

                var dbm = new DBM();
                dbm.BeginTransac();
                msg = DBM.ZBulkMerge(dbm, new[] { new { cancelCus.CustomerID, IsActive = false } }.ToDataTable(), "Customer");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkMerge(dbm, new[] { new
                {
                    contract.ContractID,
                    Status = ContractStatus.CANCEL,
                    CancelDate = DateTime.Now,
                    CancelBy = userToken.UserID.ToString(),
                    cancelCus.Reason
                } }.ToDataTable(), "Contract");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();
            }
            catch (Exception e)
            {
                return e.Message;
            }

            return "";
        }
    }

}
