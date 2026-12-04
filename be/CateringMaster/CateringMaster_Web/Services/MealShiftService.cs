
using CateringMaster_Web.Constant;
using CateringMaster_Web.Hubs;
using CateringMaster_Web.Models;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.SignalR;

namespace CateringMaster_Web.Services
{
    public interface IMealShiftService
    {
        string AddMealShiftForCus(UserToken userToken, MealShiftAddVM input);
        string Add_UpdateMenuCateForMealShift(UserToken userToken, MenuCateForMealShiftAddVM input);
        string CancelContract(UserToken userToken, string CustomerID);
        string ConfirmMealShift(UserToken userToken, MealShiftConfirmVM input);
        string ConfirmRenewedContract(UserToken userToken, MealShiftConfirmVM input);
        string GetDetailMealShift(UserToken userToken, string? customerID, out MealShiftVM results);
        string GetListMealCate(out List<MealCateVM> results);
        string GetMealShiftForHeadChef(UserToken userToken, string customerID, out MealShiftForHcVM result);
        string GetMenuCateByMealShift(UserToken userToken, string mealShiftID, out MenuForMealShiftVM result);
        string RenewedContract(UserToken userToken, RenewedContractVM input);
        string UpdateMealShift(UserToken userToken, MealShiftUpdateVM input);
    }
    public class MealShiftService : IMealShiftService
    {
        private readonly INotificationService _iNotificationService;
        private readonly IEmailService _iEmailService;
        private readonly IHubContext<ServerHub> _hubContext;
        public MealShiftService(INotificationService iNotificationService, IEmailService iEmailService, IHubContext<ServerHub> hubContext)
        {
            _iNotificationService = iNotificationService;
            _iEmailService = iEmailService;
            _hubContext = hubContext;
        }

        public string AddMealShiftForCus(UserToken userToken, MealShiftAddVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetCurrentContract", new { input.CustomerID }, out Contract contract);
                if (msg.Length > 0) return msg;

                if (contract?.ContractID != null && contract?.Status != 4)
                    return "Hiện tại có hợp đồng đang thực hiện, không thể tạo thêm mới ca ăn.".ToMessageForUser();

                if (input.StartDate.AddMonths(6) > input.EndDate)
                    return "Thời hạn hợp đồng phải ít nhất 6 tháng".ToMessageForUser();

                var ContractID = Guid.NewGuid().ToString();

                var dbm = new DBM();
                dbm.BeginTransac();
                msg = DBM.ZBulkMerge(dbm, new[] { new { input.CustomerID, IsActive = true } }.ToDataTable(), "Customer");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkCopy(dbm, new[] { new
                {
                    ContractID,
                    input.StartDate,
                    input.EndDate,
                    input.ContractCode,
                    input.CustomerID,
                    input.Notes,
                    CreatedDate = DateTime.Now,
                    CreatedBy = userToken.UserID.ToString(),
                    Status = ContractStatus.Pending,
                    IsUse = true,
                }}.ToDataTable(), "Contract");
                if (msg.Contains("Violation of UNIQUE KEY")) { dbm.RollBackTransac(); return "Mã hợp đồng đã tồn tại".ToMessageForUser(); }
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkCopy(dbm, input.MealShift.Select(a => new
                {
                    MealShiftID = Guid.NewGuid().ToString(),
                    input.CustomerID,
                    ContractID,
                    a.MealCateID,
                    a.MenuGroupID,
                    a.Notes,
                    a.EstimatedQuantity,
                    IsCancel = 0,
                    a.Price,
                }).ToList().ToDataTable(), "MealShift");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();

                _iNotificationService.AddNotification(new NotificationAddVM
                {
                    UserID = new List<string> { input.CustomerID },
                    Title = "Ca ăn theo hợp đồng",
                    Content = "Thông tin về ca ăn của công ty đã được thêm vào hệ thống vui lòng kiểm tra lại và xác nhận thông tin.",
                    Type = 1
                });
                _hubContext.Clients.All.SendAsync("UpdateMealShift", input.CustomerID);
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string ConfirmMealShift(UserToken userToken, MealShiftConfirmVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetCurrentContract", new { userToken.CustomerID }, out Contract contract);
                if (msg.Length > 0) return msg;

                if (contract == null || contract.ContractID != input.ContractID)
                    return "Hiện tại đang không có hợp đồng hoặc ca ăn để xác nhận".ToMessageForUser();
                if (contract.IsConfirm) return "Các ca ăn trong hợp đồng đã được xác nhận".ToMessageForUser();

                msg = DBM.BulkMerge(new[] { new
                {
                    input.ContractID,
                    input.IsConfirm,
                    Reason = !input.IsConfirm ? input.Reason : null,
                    Status = input.IsConfirm ? (contract.StartDate <= DateTime.Now ? ContractStatus.ACTIVE : ContractStatus.PREPARE) : ContractStatus.REJECT,
                } }.ToDataTable(), "Contract");
                if (msg.Length > 0) return msg;

                _iNotificationService.AddNotification(new NotificationAddVM
                {
                    Title = "Xác nhận hợp đồng",
                    Content = $"Hợp đồng của khách hàng {contract.CustomerCode} đã " 
                            + (input.IsConfirm ? "được xác nhận. Hãy chọn bếp trưởng phụ trách." : "bị từ chối, vui long chỉnh sửa thông tin."),
                    UserID = new List<string>{ "Manager" }
                }); ;
                _hubContext.Clients.All.SendAsync("UpdateCustomer", "Khách hàng đã xác nhận thông tin hợp đồng");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetDetailMealShift(UserToken userToken, string? customerID, out MealShiftVM results)
        {
            results = new MealShiftVM();
            try
            {
                var CustomerID = string.IsNullOrEmpty(customerID.Trim()) ? userToken.CustomerID : customerID;

                string msg = DBM.GetOne("usp_Contract_GetCurrentContract", new { CustomerID }, out results);
                if (msg.Length > 0) return msg;
                if (results == null) return "Không có hợp đồng và ca ăn phù hợp".ToMessageForUser();

                msg = DBM.GetList("usp_MealShift_GetList", new { results.ContractID }, out List<MealShiftItemVM> items);
                if (msg.Length > 0) return msg;

                results.MealShift = items;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetListMealCate(out List<MealCateVM> results)
        {
            results = new List<MealCateVM>();

            string msg = DBM.GetList("usp_MealCate_GetList", out results);
            if (msg.Length > 0) return msg;

            return "";
        }

        // nếu trạng thái khác pending mà có IsConfirm = false => gia hạn ko thành công
        public string ConfirmRenewedContract(UserToken userToken, MealShiftConfirmVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetContractByID", new { input.ContractID }, out Contract contract);
                if (msg.Length > 0) return msg;
                if (contract.Status != ContractStatus.RENEWED)
                    return "Hợp đồng không trong trạng thái yêu cầu gia hạn.".ToMessageForUser();

                msg = DBM.BulkMerge(new[] { new
                {
                    input.ContractID,
                    input.IsConfirm,
                    EndDate = input.IsConfirm ? contract.RenewDate : contract.EndDate,
                    Reason = !input.IsConfirm ? input.Reason : null,
                    Status = contract.OldStatus,
                } }.ToDataTable(), "Contract");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string RenewedContract(UserToken userToken, RenewedContractVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetContractByID", new { input.ContractID }, out Contract contract);
                if (msg.Length > 0) return msg;
                if (contract.EndDate >= input.EndDate)
                    return "Ngày gia hạn phải lớn hơn ngày kết".ToMessageForUser();

                // Thêm điều kiện gia hạn khi nào

                msg = DBM.BulkMerge(new[] { new
                {
                    input.ContractID,
                    RenewDate = input.EndDate,
                    Status = ContractStatus.RENEWED,
                    IsConfirm = false,
                    OldStatus = contract.Status,
                } }.ToDataTable(), "Contract");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string UpdateMealShift(UserToken userToken, MealShiftUpdateVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetContractByID", new { input.ContractID }, out Contract contract);
                if (msg.Length > 0) return msg;

                if (contract == null)
                    return "Không tìm thấy hợp đồng và ca ăn phù hợp.".ToMessageForUser();
                if (contract.IsConfirm && contract.Status != ContractStatus.Pending)
                    return "Thông tin ca ăn đã được xác nhận, Không thể chỉnh sửa.".ToMessageForUser();

                msg = DBM.GetList("usp_MealShift_GetListByContractID", new { input.ContractID }, out List<MealShiftItemVM> mealShifts);
                if (msg.Length > 0) return msg;

                var dbm = new DBM();
                dbm.BeginTransac();
                msg = DBM.ZBulkMerge(dbm, new[] { new
                {
                    contract.ContractID,
                    input.StartDate,
                    input.EndDate,
                    input.ContractCode,
                    input.Notes,
                    Status = ContractStatus.Pending,
                }}.ToDataTable(), "Contract");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkDelete(dbm, mealShifts.Select(a => new { a.MealShiftID }).ToList().ToDataTable(), "MealShift");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkCopy(dbm, input.MealShift.Select(a => new
                {
                    MealShiftID = Guid.NewGuid().ToString(),
                    contract.CustomerID,
                    contract.ContractID,
                    a.MealCateID,
                    a.MenuGroupID,
                    a.Notes,
                    a.EstimatedQuantity,
                    IsCancel = 0,
                    a.Price,
                }).ToList().ToDataTable(), "MealShift");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();

                _hubContext.Clients.All.SendAsync("UpdateMealShift", contract.CustomerID);
                _iNotificationService.AddNotification(new NotificationAddVM
                {
                    UserID = new List<string> { contract.CustomerID },
                    Title = "Ca ăn theo hợp đồng",
                    Content = "Thông tin về ca ăn của công ty đã được thay đổi vui lòng kiểm tra lại và xác nhận thông tin.",
                    Type = 1
                });
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string Add_UpdateMenuCateForMealShift(UserToken userToken, MenuCateForMealShiftAddVM input)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { new
                {
                    input.MealShiftID,
                    MenuCateIDs = string.Join(";", input.ListMenuCateID),
                }}.ToDataTable(), "MealShift");
                if (msg.Length > 0) return msg;
            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string GetMealShiftForHeadChef(UserToken userToken, string CustomerID, out MealShiftForHcVM result)
        {
            result = new MealShiftForHcVM();
            try
            {
                string msg = DBM.GetOne("usp_Contract_GetCurrentContract", new { CustomerID }, out result);
                if (msg.Length > 0) return msg;
                if (result == null) return "Khách hàng chưa được thêm hợp đồng và ca ăn vào hệ thống.".ToMessageForUser();

                msg = DBM.GetList("usp_MealShift_GetListForHC", new { CustomerID }, out List<MealShiftHCItemVM> items);
                if (msg.Length > 0) return msg;

                result.MealShift = items;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetMenuCateByMealShift(UserToken userToken, string MealShiftID, out MenuForMealShiftVM result)
        {
            result = new MenuForMealShiftVM();
            try
            {
                string msg = DBM.GetOne("usp_MealShift_GetByID", new { MealShiftID }, out result);
                if (msg.Length > 0) return msg;

                msg = DBM.GetList("usp_MenuCate_GetListByMealShiftID", new { MealShiftID }, out List<MS_MenuCateItemVM> ListMenuCate);
                if (msg.Length > 0) return msg;

                result.ListMenuCate = ListMenuCate;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string CancelContract(UserToken userToken, string CustomerID)
        {
            try
            {
                string msg = DBM.ExecStore("usp_Contract_Cancel", new { CustomerID });
                if (msg.Length > 0) return msg;


            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }
    }
}
