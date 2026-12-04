using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels.GuestContactVM;
using CateringMaster_Web.ViewModels.JobPostingVM;
using CommonLBR.BaseCommon;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface IGuestContactService
    {
        string InsertGuestContact(CreateGuestContactVM input);
        string ListGuest(string? TextSearch, int PageSize, int CurrentPage, int Status, out dynamic result);
        string ConfirmGuest(string GuestContactID, ConfirmGuestVm guest);
        string InsertGuestJob(string JobPostingID, CreateGuestJobVM input);
        string ListGuestJob(string? TextSearch, string JobPostingID, int PageSize, int CurrentPage, int Status, out dynamic result);

    }
    public class GuestContactService : IGuestContactService
    {
        public string InsertGuestContact(CreateGuestContactVM input)
        {
            string msg = DBM.GetOne("usp_GuestContact_CheckExistGuest", new { input.Email, input.PhoneNumber }, out object checkExist);
            if (msg.Length > 0) return msg;

            if (Convert.ToInt32(checkExist) > 0) return "Thông tin liên hệ của khách hàng đã được lưu vào trong hệ thống".ToMessageForUser();

            DBM dbm = new DBM();
            dbm.BeginTransac();
            input.GuestContactID = Guid.NewGuid();
            msg = DBM.ZBulkCopy(dbm, new[] {
                new {
                GuestContactID = input.GuestContactID.ToString(),
                input.FullName,
                input.Email,
                input.PhoneNumber,
                input.Address,
                input.Title,
                input.Content,
                Status = 1,
                Type = 1,
                CreatedDate = DateTime.Now
            } }.ToDataTable(), "GuestContact"); ;
            if (msg.Length > 0) return msg;
            dbm.CommitTransac();
            return "";
        }

        public string ListGuest(string? TextSearch, int PageSize, int CurrentPage, int Status, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_GuestContact_GetListGuest",
                new
                {
                    TextSearch,
                    Status,
                    CurrentPage,
                    PageSize
                },
                out int Total, out List<ListGuestVM> guest);

            if (msg.Length > 0) return msg;

            result.Total = Total;
            result.guests = guest;

            return "";
        }

        public string ConfirmGuest(string GuestContactID, ConfirmGuestVm guest)
        {

            if (!string.IsNullOrEmpty(GuestContactID))
            {
                guest.GuestContactID = GuestContactID;
            }
            string msg = DBM.ZBulkMerge(new DBM(), new[] { guest }.ToDataTable(), "GuestContact");

            if (msg.Length > 0) return msg;
            return "";
        }


        public string InsertGuestJob(string JobPostingID, CreateGuestJobVM input)
        {
            string msg = DBM.GetOne("usp_GuestContact_CheckExistGuest", new { input.Email, input.PhoneNumber }, out object checkExist);
            if (msg.Length > 0) return msg;

            if (Convert.ToInt32(checkExist) > 0) return "The customer's contact information already exists in the system!".ToMessageForUser();

            var age = DateTime.Now.Year - input.Birthday.Year;
            if (input.Birthday.Date > DateTime.Now.AddYears(-age)) age--;
            if (age < 18)
            {
                return "Người ứng tuyển phải ít nhất 18 tuổi.".ToMessageForUser();
            }

            if (age > 65)
            {
                return "Người ứng tuyển không được quá 65 tuổi.".ToMessageForUser();
            }

            if (!input.IsAccept)
            {
                return "Bạn chưa đồng ý với quy định và thỏa thuận".ToMessageForUser();
            }

            DBM dbm = new DBM();
            dbm.BeginTransac();
            var GuestContactID = Guid.NewGuid().ToString();
            msg = DBM.ZBulkCopy(dbm, new[] {
                new {
                GuestContactID,
                JobPostingID,
                input.Title,
                input.FullName,
                input.PhoneNumber,
                input.Birthday,
                input.Address,
                input.Email,
                input.Content,
                input.File,
                input.IsAccept,
                Status = 1,
                Type = 2,
                CreatedDate = DateTime.Now
            } }.ToDataTable(), "GuestContact"); ;
            if (msg.Length > 0) return msg;
            dbm.CommitTransac();
            return "";
        }


        public string ListGuestJob(string? TextSearch, string JobPostingID, int PageSize, int CurrentPage, int Status, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_GuestContact_GetListGuestJob",
                new
                {
                    TextSearch,
                    JobPostingID,
                    Status,
                    CurrentPage,
                    PageSize
                },
                out int Total, out List<ListGuestJobVM> guestJob);

            if (msg.Length > 0) return msg;

            result.Total = Total;
            result.guestJob = guestJob;

            return "";
        }

    }
}
