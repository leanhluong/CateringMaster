using CateringMaster_Web.Cached;
using CateringMaster_Web.Constant;
using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.MenuVM;
using CateringMaster_Web.ViewModels.RoleVM;
using CommonLBR.BaseCommon;
using System.Data;
using System.Dynamic;
using System.Net.NetworkInformation;

namespace CateringMaster_Web.Services
{
    public interface IRoleService
    {
        string CreateUpdate(CreateUpdateRole model, UserToken userToken);
        string GetList(RoleGetListVM request, UserToken userToken, out object lstRole);
        string ListCustomer(out List<ListRoleVM> roles);


        //string GetRoleById(int roleId, UserToken userToken, out object roleResponse);
    }
    public class RoleService : IRoleService
    {
        public string GetList(RoleGetListVM request, UserToken userToken, out dynamic result)
        {
            result = new ExpandoObject();

            string msg = DBM.GetList("usp_Role_GetList", request, out List<RolesVM> lt);
            if (msg.Length > 0) return msg;
            msg = DataCached.GetListFunction(out List<Function> ltFunctionCached);
            if (msg.Length > 0) return msg;
            msg = DataCached.GetAllFunctionCategory(out List<FunctionCategory> ltCategoryCached);
            if (msg.Length > 0) return msg;

            var ltFunctionCategory = ltFunctionCached.Join(ltCategoryCached, f => f.CategoryID, c => c.CategoryID, (f, c) => new { c.CategoryID, DescriptionCategory = c.Description, f.FunctionID, DescriptionFunction = f.Description });

            msg = CheckPermissionRole(userToken, out dynamic buttonShow);
            if (msg.Length > 0) return msg;

            result.data = lt.Select(x => new
            {
                x.RoleID,
                x.RoleName,
                x.Description,
                x.IsDelete,
                x.LastUpdate,
                x.RoleType,
                ListCategory = ltFunctionCategory.Join(x.ListFunction, fc => fc.FunctionID, f => f, (fc, f) => fc).GroupBy(
                    fc => new { fc.CategoryID, fc.DescriptionCategory },
                    fc => new { fc.FunctionID, fc.DescriptionFunction },
                    (c, f) => new
                    {
                        c.CategoryID,
                        c.DescriptionCategory,
                        ListFunction = f.ToList()
                    })
            });
            result.ButtonShow = buttonShow;
            return "";
        }
        private string CheckPermissionRole(UserToken userToken, out dynamic buttonShow)
        {
            buttonShow = null;
            string msg = Check(userToken.UserID, TabMenu.Role, ButtonShow.IsInsert, out bool IsInsert);
            if (msg.Length > 0) return msg;
            msg = Check(userToken.UserID, TabMenu.Role, ButtonShow.IsUpdate, out bool IsUpdate);
            if (msg.Length > 0) return msg;
            msg = Check(userToken.UserID, TabMenu.Role, ButtonShow.IsDelete, out bool IsDelete);
            if (msg.Length > 0) return msg;

            buttonShow = new
            {
                IsInsert = IsInsert,
                IsUpdate = IsUpdate,
                IsDelete = IsDelete
            };
            return "";
        }
        public string Check(Guid? UserID, int TabID, string Role, out bool HasRole)
        {
            HasRole = false;
            string msg = DataCached.GetUserFuntion(UserID, out List<Function> ltFunction);
            if (msg.Length > 0) return msg;

            if (ltFunction == null) return "";

            HasRole = ltFunction.Where(f => f.CategoryID == TabID).Any(f => f.ButtonShow == Role);
            return "";
        }

        public string GetRoleById(int RoleID, UserToken userToken, out object roleResponse)
        {
            roleResponse = new ExpandoObject();
            string msg = DBM.GetList("usp_Role_GetOneByID", new { RoleID }, out List<Roles> ltRole);
            if (msg.Length > 0) return msg;
            if (RoleID != 0)
            {
                if (ltRole == null || ltRole.Count == 0 || !ltRole.Any(r => !string.IsNullOrEmpty(r.RoleName))) return "Nhóm quyền không tồn tại".ToMessageForUser();
            }

            //msg = DBM.GetList("sp_Role_GetAllForCached", out List<RoleTypeVM> listRoleType);
            //if (msg.Length > 0) return msg;

            var role = ltRole.FirstOrDefault(r => r.RoleID != 0) ?? new Roles();
            ltRole = ltRole.Select(r =>
            {
                if (r.RoleID == 0)
                {
                    r.RoleID = role.RoleID;
                    r.RoleName = role.RoleName;
                    r.RoleType = role.RoleType;
                    r.Description = role.Description;
                    r.AccountId = role.AccountId;
                    r.IsDelete = role.IsDelete;
                }
                return r;
            }).ToList();

            // .. Lấy ra phân quyền hiện thị danh mục
            msg = DBM.GetList("usp_RoleCategoryPost_GetByRoleID", new { RoleID }, out List<object> ltCategoryPostID);
            if (msg.Length > 0) return msg;

            roleResponse = ltRole.GroupBy(
                x => new { x.RoleID, x.RoleName, x.Description, x.IsDelete, x.AccountId, x.RoleType },
                x => new { x.CategoryId, x.Identity, x.Type, x.FunctionCategoryName, x.FunctionId, x.FunctionName, x.ApiUrl, x.ButtonShow, x.IsChecked, x.Order },
                (a, b) => new
                {
                    a.RoleID,
                    a.RoleName,
                    a.Description,
                    a.IsDelete,
                    a.AccountId,
                    a.RoleType,
                    ListRole = b.GroupBy(x => new { x.CategoryId, x.Identity, x.Type, x.FunctionCategoryName },
                                                        x => new { x.FunctionId, x.FunctionName, x.ApiUrl, x.ButtonShow, x.IsChecked, x.Order },
                                                        (aa, bb) => new
                                                        {
                                                            aa.CategoryId,
                                                            aa.Identity,
                                                            aa.Type,
                                                            aa.FunctionCategoryName,
                                                            ListItem = bb.OrderBy(x => x.Order)
                                                        }),
                    //ListRotype = listRoleType
                }
            ).ToList().FirstOrDefault();
            return "";
        }

        public string CreateUpdate(CreateUpdateRole model, UserToken userToken)
        {
            string msg = "";
            if (model.RoleID > 0) // Kiểm tra role tồn tại
            {
                msg = DBM.GetOne("usp_Role_GetRoleById", new { model.RoleID }, out Role role);
                if (msg.Length > 0) return msg;
                if (role == null) return "Nhóm quyền không tồn tại".ToMessageForUser();
            }

            // Kiểm tra tồn tại tên nhóm quyền
            msg = DataCached.GetAllRole(out List<Role> ltRoleCached);
            if (msg.Length > 0) return msg;
            if (ltRoleCached.Any(r => r.RoleName.Trim().ToLower() == model.RoleName.Trim().ToLower() && r.RoleID != model.RoleID))
                return $"Đã tồn tại nhóm quyền có tên: {model.RoleName}".ToMessageForUser();

            if (model.ListFuntionID.Count > 0)
            {
                // Kiểm tra tồn tại của từng funtion id
                msg = DataCached.GetListFunction(out List<Function> listFuntion);
                if (msg.Length > 0) return msg;
                model.ListFuntionID.ForEach(r =>
                {
                    if (!listFuntion.Any(k => k.FunctionID == r))
                    {
                        msg = $"Không tồn tại quyền với id = {r}".ToMessageForUser();
                        return;
                    }
                });
                if (msg.Length > 0) return msg;
            }

            // Update 2 bảng thì tạo transaction
            DBM dbm = new();
            dbm.BeginTransac();
            try
            {

                msg = dbm.ExecStore("usp_Role_InsertUpdate", new { model.RoleID, model.RoleName, model.Description, Type = model.RoleType, IsDelete = !model.IsActive }, out int roleIdNew);
                if (msg.Length > 0) return msg;

                // Xóa bảng quan hệ p_role_funtion ----- (bỏ) và p_user_role
                msg = dbm.ExecStore("usp_RoleFuntion_DeleteByRoleID", new { model.RoleID });
                if (msg.Length > 0) return msg;
                msg = dbm.ExecStore("usp_RoleCategoryPost_ClearByRoleID", new { model.RoleID });
                if (msg.Length > 0) return msg;

                //DBM.ZBulkCopy(dbm, model.ListCategoryPost.Select(cp => new { model.RoleID, CategoryID = cp }).ToDataTable(), "role_categorypost");
                //if (msg.Length > 0) return msg;

                var roleFuntion = model.ListFuntionID.Select(r => new { RoleID = roleIdNew, FunctionID = r }).Distinct().ToList();
                if (roleFuntion.Count > 0) msg = DBM.ZBulkCopy(dbm, roleFuntion.ToDataTable(), "p_role_funtion"); // Dùng bulkmerge để insert 1 loạt bản ghi
                if (msg.Length > 0) return msg;

                dbm.CommitTransac();
                Log.WriteHistoryLog("Thêm mới/Cập nhật nhóm quyền: " + model.RoleName, model.RoleID.ToString(), userToken.UserID.ToString());
                Log.WriteActivityLog("Thêm mới/Cập nhật nhóm quyền: " + model.RoleName, userToken.UserID, IP: userToken.IpAddress);
            }
            catch (Exception ex)
            {
                msg = ex.Message + ".Stacktrace: " + ex.StackTrace;
                return msg;
            }
            finally
            {
                // trường hợp có lỗi thì rollback transaction
                if (msg.Length > 0 && dbm.transac != null) dbm.RollBackTransac();
                dbm.Dispose();
            }
            return "";
        }

        public string ListCustomer(out List<ListRoleVM> roles)
        {
            string msg = DBM.GetList("usp_Role_GetListRole", out roles);
            if (msg.Length > 0) return msg;
            return "";
        }
    }
}
