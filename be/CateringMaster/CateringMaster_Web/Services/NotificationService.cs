using CateringMaster_Web.Hubs;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.SignalR;
using System.Drawing.Printing;
using System.Dynamic;
using System.Threading;

namespace CateringMaster_Web.Services
{
    public interface INotificationService
    {
        string AddNotification(NotificationAddVM notification);
        string GetNotification(UserToken userToken, int pageSize, out dynamic results);
        string UpdateReadNotify(UserToken userToken, string NotificationID);
        string UpdateReadAllNotify(UserToken userToken);
    }
    public class NotificationService : INotificationService
    {
        private readonly IHubContext<ServerHub> _hubContext;
        public NotificationService(IHubContext<ServerHub> hubContext)
        {
            _hubContext = hubContext;
        }
        public string AddNotification(NotificationAddVM notification)
        {
            try
            {
                string msg = "";
                var list = new List<string>();
                if (notification.UserID[0] == "HeadChef")
                {
                    msg = Common.Paging("usp_user_GetListUser",
                                                new
                                                {
                                                    TextSearch = "",
                                                    RoleName = "Head Chef",
                                                    IsActive = true,
                                                    PageSize = 10000,
                                                    CurrentPage = 1
                                                }, out int Total, out List<UserModelList> userModel);
                    if (msg.Length > 0) return msg;
                    list.AddRange(userModel.Select(a => a.UserID).ToList());
                }

                if (notification.UserID[0] == "Manager")
                {
                    list.Add("00000000-0000-0000-0000-000000001047");
                }
                if (notification.UserID[0] == "Accountant")
                {
                    msg = Common.Paging("usp_user_GetListUser",
                                                new
                                                {
                                                    TextSearch = "",
                                                    RoleName = "Accountant",
                                                    IsActive = true,
                                                    PageSize = 10000,
                                                    CurrentPage = 1
                                                }, out int Total, out List<UserModelList> userModel);
                    if (msg.Length > 0) return msg;
                    list.AddRange(userModel.Select(a => a.UserID).ToList());
                }

                notification.UserID = list.Count == 0 ? notification.UserID : list;

                msg = DBM.BulkCopy(notification.UserID.Select(a => new
                {
                    NotificationID = Guid.NewGuid().ToString(),
                    UserID = a,
                    notification.Title,
                    notification.Content,
                    notification.RedirectUrl,
                    notification.Type,
                    IsRead = false,
                    CreatedDate = DateTime.Now.AddHours(7),
                }).ToList().ToDataTable(), "Notification");
                if (msg.Length > 0) return msg;

                _hubContext.Clients.All.SendAsync("HaveNewNotification", "Có thông báo mới");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetNotification(UserToken userToken, int pageSize, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = Common.Paging("usp_Notification_getNotification", new { UserID = userToken.UserID.ToString(), pageSize }, out int Total, out List<NotificationVM> notifications);
                if (msg.Length > 0) return msg;

                results.Notifications = notifications;
                results.TotalUnRead = Total;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string UpdateReadAllNotify(UserToken userToken)
        {
            try
            {
                string msg = DBM.ExecStore("usp_Notification_UpdateReadAll", new { UserID = userToken.UserID.ToString() });
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string UpdateReadNotify(UserToken userToken, string NotificationID)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { new { NotificationID, IsRead = true } }.ToDataTable(), "Notification");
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
