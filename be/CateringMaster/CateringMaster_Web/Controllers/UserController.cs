using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.RoleVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class UserController : Authentication
    {
        private readonly IUserService _iUserService;
        private readonly IAuthenticate _iAuthenticate;

        public UserController(IUserService iUserService, IAuthenticate iAuthenticate, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iUserService = iUserService;
            _iAuthenticate = iAuthenticate;
        }

        [HttpPost("CreateUser")]
        public Result CreateUser(UserRegister userRegister)
        {
            if (!userRegister.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

            string msg = _iAuthenticate.DoRegister(userRegister);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpGet("ViewProfile")]
        public Result ViewProfile()
        {
            // Khởi tạo usermodel
            UserModel usermodel;
            string msg = _iUserService.ViewProfile(userToken, out usermodel);

            if (msg.Length > 0)
            {
                // Trả về thông điệp lỗi cho client mà không ghi log
                return Log.ProcessError(msg).ToResultError(); // Trả về thông điệp lỗi cho client
            }
            return usermodel.ToResultOk(); // Trả về kết quả nếu không có lỗi
        }
        [HttpGet("ViewUserProfile")]
        public Result ViewUserProfile(string UserId)
        {
            string msg = _iUserService.ViewUserProfile(UserId, out UserModelList userModel);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return userModel.ToResultOk();
        }

        [HttpGet("ListUser")]
        public Result ListUser(string? TextSearch, string? RoleName, bool? IsActive, int PageSize, int CurrentPage)
        {
            string msg = _iUserService.ListUser(TextSearch, RoleName, IsActive, PageSize, CurrentPage, out object userModel);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return userModel.ToResultOk();
        }

        [HttpPut("UpdateProfile")]
        public Result UpdateProfile(UserUpdateModel user)
        {
            string msg = _iUserService.UpdateProfile(userToken, user);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpPut("UpdateStatus")]
        public Result UpdateStatus(string UserID, bool IsActive)
        {
            string msg = _iUserService.UpdateStatus(UserID, IsActive);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "Oke".ToResultOk();
        }

        [HttpPut("UpdateRole")]
        public Result UpdateRole(string UserID, EditRoleVM role)
        {
            string msg = _iUserService.UpdateRoleUser(UserID, role);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpGet("GetListHeadChef")]
        public Result GetList()
        {
            string msg = _iUserService.ListHeadChef(out List<ListChef> chef);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return chef.ToResultOk();
        }
    }
}
