using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.RoleVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class RoleController : Authentication
    {
        private readonly IRoleService _iRoleService;
        public RoleController(IRoleService roleService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iRoleService = roleService;
        }

        //[HttpGet("GetByRoleID")]
        //public Result GetByRoleId(int roleId)
        //{
        //    if (roleId < 0) return "ID nhóm quyền không hợp lệ".ToMessageForUser().ToResultError();

        //    string msg = _iRoleService.GetRoleById(roleId, userToken, out object roleResponse);
        //    if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

        //    return roleResponse.ToResultOk();
        //}

        [HttpGet("GetListRole")]
        public Result GetList()
        {
            string msg = _iRoleService.ListCustomer(out List<ListRoleVM> roles);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return roles.ToResultOk();
        }
        //[HttpPost("CreateOrUpdateRole")]
        //public Result CreateOrUpdateRole(CreateUpdateRole model)
        //{
        //    if (!model.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

        //    string msg = _iRoleService.CreateUpdate(model, userToken);
        //    if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
        //    return Result.GetResultOk();
        //}
    }
}
