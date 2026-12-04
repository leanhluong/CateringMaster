using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.RoleVM;
using CommonLBR.BaseCommon;

using Microsoft.AspNetCore.Http;
using System.Dynamic;
using System.Text;


namespace CateringMaster_Web.Services
{
    public interface IUserService
    {

        public string ViewProfile(UserToken userToken, out UserModel userModel);
        public string ListUser(string? TextSearch, string? RoleName, bool? IsActive, int PageSize, int CurrentPage, out dynamic userModel);
        public string UpdateProfile(UserToken userToken, UserUpdateModel user);
        public string ViewUserProfile(string UserId, out UserModelList userModel);
        public string UpdateStatus(string UserID, bool IsActive);

        public string UpdateRoleUser(string UserID, EditRoleVM role);
        public string ListHeadChef(out List<ListChef> chef);


    }
    public class UserService : IUserService
    {
        public UserService() { }
        // Phương thức trong UserService
        public string ViewProfile(UserToken userToken, out UserModel userModel)
        {
            string msg = DBM.GetOne("usp_user_GetViewProfile", new { Id = userToken.UserID.ToString() }, out userModel);
            if (msg.Length > 0) return msg; // Trả về thông điệp lỗi nếu có
            return ""; // Không có lỗi
        }

        public string ViewUserProfile(string UserId, out UserModelList userModel)
        {
            string msg = DBM.GetOne("usp_User_GetViewUserProfile", new { UserId }, out userModel);
            if (msg.Length > 0) return msg;

            return "";
        }

        public string ListUser(string? TextSearch, string? RoleName, bool? IsActive, int PageSize, int CurrentPage, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = Common.Paging("usp_user_GetListUser",
                new
                {
                    TextSearch,
                    RoleName,
                    IsActive,
                    PageSize,
                    CurrentPage
                },
                out int Total, out List<UserModelList> userModel);
            if (msg.Length > 0) return msg;

            result.Total = Total;
            result.User = userModel;
            return "";
        }

        public string UpdateProfile(UserToken userToken, UserUpdateModel user)
        {
            user.UserID = userToken.UserID.ToString();
            string msg = DBM.ZBulkMerge(new DBM(), new[] { user }.ToDataTable(), "user");
            if (msg.Length > 0) return msg;
            return "";
        }

        public string UpdateStatus(string UserID, bool IsActive)
        {
            string msg = DBM.ZBulkMerge(new DBM(), new[] { new { UserID, IsActive } }.ToDataTable(), "user");
            if (msg.Length > 0) return msg;
            return "";
        }
        public string UpdateRoleUser(string UserID, EditRoleVM user)
        {
            user.UserID = UserID.ToString();
            string msg = DBM.ZBulkMerge(new DBM(), new[] { user }.ToDataTable(), "user");
            if (msg.Length > 0) return msg;
            return "";
        }

        public string ListHeadChef(out List<ListChef> chef)
        {
            string msg = DBM.GetList("usp_user_GetListChef", out chef);
            if (msg.Length > 0) return msg;
            return "";
        }

    }
}
