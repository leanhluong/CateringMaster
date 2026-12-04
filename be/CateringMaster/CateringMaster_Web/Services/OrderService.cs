
using CateringMaster_Web.Constant;
using CateringMaster_Web.Hubs;
using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.Order;
using CommonLBR.BaseCommon;
using MailKit.Search;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.SignalR;
using System.Diagnostics.Contracts;
using System.Dynamic;
using System.Net.NetworkInformation;

namespace CateringMaster_Web.Services
{
    public interface IOrderService
    {
        string CreateOrder(UserToken userToken, CreateOrderVM input);
        string GetDetailOrder(string orderID, out OrderDetailVM result);
        string GetInforToOrder(UserToken userToken, DateTime orderDate, out dynamic result);
        string GetListOrderForCustomer(UserToken userToken, int pageSize, int currentPage, DateTime? StartDate, DateTime? EndDate, string TextSearch, int Status, out dynamic result);
        string GetListOrderForManage(UserToken userToken, string? CustomerID, string? HeadChefID, string? DriverID, string? TextSearch, int pageSize, int currentPage, int Type, DateTime? StartDate, DateTime? EndDate, int Status, out dynamic result);
        string ConfirmOrder(UserToken userToken, ConfirmOrderVM input);
        string AssignDriver(UserToken userToken, AssignDriverVM input);
        string ChangeStatus(UserToken userToken, string orderID, int Status);
        string ConfirmComplele(UserToken userToken, ConfirmCompleleOrderVM input, int delivered);
        string CancelOrder(UserToken userToken, CancelOrderVM input);
        string CheckIsCancel(UserToken userToken, string CustomerID, DateTime OrderDate, string? MealCateID, out bool isCancel);
        string UpdateOrder(UserToken userToken, UpdateOrderVM input);
        string GetListOrderForHeadChef(UserToken userToken, string? customerID, int pageSize, int currentPage, string? TextSearch, DateTime? startDate, DateTime? endDate, int status, out dynamic result);
        string CancelSpecificOrder(UserToken userToken, CancelSpeOrderVM input);
        string GetListOrderForDriver(UserToken userToken, string? customerID, int pageSize, int currentPage, string? TextSearch, DateTime? startDate, DateTime? endDate, int status, out object result);
    }
    public class OrderService : IOrderService
    {
        private readonly INotificationService _iNotificationService;
        private readonly IHubContext<ServerHub> _hubContext;
        public OrderService(IHubContext<ServerHub> hubContext, INotificationService iNotificationService)
        {
            _hubContext = hubContext;
            _iNotificationService = iNotificationService;
        }

        public string CreateOrder(UserToken userToken, CreateOrderVM input)
        {
            try
            {
                var time = input.Orderdate - DateTime.Now;
                if (time.TotalHours < 24) return "Đã quá hạn đặt cơm, bạn cần đặt trước ít nhất 24h.".ToMessageForUser();

                string msg = DBM.GetOne("usp_Order_GetInforToOrder", new { CustomerID = userToken.UserID.ToString(), input.Orderdate }, out InforToOrder InforToOrder);
                if (msg.Length > 0) return msg;

                DBM dbm = new DBM();
                dbm.BeginTransac();
                var OrderID = Guid.NewGuid().ToString();

                msg = DBM.ZBulkCopy(dbm, new[] { new
                {
                    OrderID,
                    OrderDate = input.Orderdate,
                    TimeOrder = input.Orderdate.AddHours(7).TimeOfDay,
                    CustomerID = userToken.UserID.ToString(),
                    InforToOrder.HeadChefID,
                    Notes = input.Note,
                    Status = OrderStatus.Pending,
                    IsCancel = false,
                    OrderCode = $"{InforToOrder.CustomerCode}-{input.Orderdate.ToString("MMyy")}-{(InforToOrder.NumOrders+1).ToString("D4")}",
                    input.Address,
                    input.PhoneNumber,
                    Type = 2,
                } }.ToDataTable(), "Order");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkMerge(dbm, new[] { new { CustomerID = userToken.UserID.ToString(), NumOrders = InforToOrder.NumOrders + 1 } }.ToDataTable(), "Customer");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                var MenuID = Guid.NewGuid().ToString();
                msg = DBM.ZBulkCopy(dbm, new[] { new
                {
                    MenuID,
                    MenuDate = input.Orderdate,
                    MenuCateID = 20,
                    CreatedBy = userToken.UserID.ToString(),
                    CreatedDate = DateTime.Now,
                    IsDraft = false,
                    InforToOrder.HeadChefID,
                } }.ToDataTable(), "Menu");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                // Insert into MenuOrder
                msg = DBM.ZBulkCopy(dbm, new[] { new
                {
                    MenuOrderID = Guid.NewGuid().ToString(),
                    OrderID,
                    EstimatedQuantity = input.Quantity,
                    ActualQuantity = input.Quantity,
                    TotalPrice = input.Quantity * input.Price,
                    input.Price,
                    IsConfirm = true,
                    CustomerID = userToken.UserID.ToString(),
                    MenuID,
                } }.ToDataTable(), "MenuOrder");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                // Insert Into MenuItem
                msg = DBM.ZBulkCopy(dbm, input.MenuItems.Select(a => new
                {
                    MenuItemID = Guid.NewGuid().ToString(),
                    MenuID,
                    a.DishID,
                    a.DishCategoryID,
                    IsDraft = false
                }).ToList().ToDataTable(), "MenuItem");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();

                _iNotificationService.AddNotification(new NotificationAddVM
                {
                    UserID = new List<string> { "00000000-0000-0000-0000-000000001047" },
                    Title = "Đơn hàng mới",
                    Content = $"Khách hàng '{InforToOrder.CustomerCode}' đã tạo 1 đơn hàng đặc biệt, vui lòng kiểm tra và xác nhận đơn hàng.",
                    RedirectUrl = "",
                    Type = 1
                });
                _hubContext.Clients.All.SendAsync("UpdateListOrder", "");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetDetailOrder(string orderID, out OrderDetailVM result)
        {
            result = new OrderDetailVM();

            try
            {
                string msg = DBM.GetOne("usp_Order_GetDetail", new { OrderID = orderID }, out result);
                if (msg.Length > 0) return msg;

                msg = DBM.GetList("usp_Meal_GetListMealByOrder", new { OrderID = orderID }, out List<MealOrderVM> MealLst);
                if (msg.Length > 0) return msg;

                foreach (var item in MealLst)
                {
                    msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID = item.MenuID, IsCus = false }, out List<MenuItemVM> menuItems);
                    if (msg.Length > 0) return msg;

                    item.MenuItems = menuItems;
                }

                result.MenuOrders = MealLst;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetInforToOrder(UserToken userToken, DateTime orderDate, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {
                // Get Customer Infor with newest contract
                string msg = DBM.GetOne("usp_Customer_GetInforByRepresentID", new { RepresentID = userToken.UserID.ToString(), orderDate }, out CustomerInforOrderVM customer);
                if (msg.Length > 0) return msg;

                // Check Contract còn hiệu lực hay ko
                if (customer?.ContractStatus != ContractStatus.ACTIVE) return "Hợp đồng không có hiệu lực!!!".ToMessageForUser();
                //if (customer?.MenuID == null) return $"Không có thực đơn cho ngày {orderDate.ToStringDDMMYYYY("")}".ToMessageForUser();

                // Get Meal Infor on Contract
                msg = DBM.GetList("usp_Meal_GetListMealByContract", new { customer?.ContractID }, out List<MealsOrderVM> MealLst);
                if (msg.Length > 0) return msg;

                // Nếu không có suất ăn nào thì báo lỗi
                if (MealLst == null || MealLst.Count() == 0) return "Không có suất ăn nào trong hợp đồng, vui long liên hệ admin để kiểm tra lại hợp đồng.".ToMessageForUser();

                foreach (var item in MealLst)
                {
                    msg = DBM.GetList("usp_Meal_GetMealPrice", new { item.MealID, }, out List<MealPriceVM> PriceLst);
                    if (msg.Length > 0) return msg;

                    item.MealPrice = PriceLst;
                }

                result.Customer = customer;
                result.Meal = MealLst;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }


        public string GetListOrderForHeadChef(UserToken userToken, string? customerID, int pageSize, int currentPage, string? TextSearch, DateTime? StartDate, DateTime? EndDate, int Status, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {
                // Set parameters for the stored procedure
                var parameters = new
                {
                    HeadchefID = userToken.UserID.ToString(),
                    RepresentID = customerID,
                    StartDate,
                    EndDate,
                    Status,
                    TextSearch,
                    currentPage,
                    pageSize
                };

                // Call the stored procedure to get the list of orders
                string msg = Common.Paging("usp_Order_GetListOrderForHeadChef", parameters, out int Total, out List<OrderListForHeadChefVM> OrderLst);
                if (msg.Length > 0) return msg;

                // For each order, get the order details
                const int batchSize = 100;
                var orderDetail = new List<OrderDetailForHcVM>();
                for (int i = 0; i < OrderLst.Count; i += batchSize)
                {
                    var batchIds = OrderLst.Skip(i).Take(batchSize).Select(a => a.OrderID).ToList();

                    var listOrderID = string.Join(";", batchIds);
                    msg = DBM.GetList("usp_OrderDetail_GetListOrderByID", new { listOrderID }, out List<OrderDetailForHcVM> item);
                    if (!string.IsNullOrEmpty(msg)) return msg;

                    orderDetail.AddRange(item);
                }
                var orderDetailDict = orderDetail.GroupBy(f => f.OrderID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var order in OrderLst)
                {
                    order.OrderDetail = orderDetailDict.ContainsKey(order.OrderID) ? orderDetailDict[order.OrderID] : new List<OrderDetailForHcVM>();
                }

                result.Total = Total;
                result.Order = OrderLst;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetListOrderForCustomer(UserToken userToken, int pageSize, int currentPage, DateTime? StartDate, DateTime? EndDate, string? TextSearch, int Status, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {
                // Set parameters for the stored procedure
                var parameters = new
                {
                    RepresentID = userToken.UserID.ToString(),
                    StartDate,
                    EndDate,
                    Status,
                    currentPage,
                    pageSize,
                    TextSearch,
                };

                // Call the stored procedure to get the list of orders
                string msg = Common.Paging("usp_Order_GetListOrderForCustomer", parameters, out int Total, out List<OrderListForCustomerVM> OrderLst);
                if (msg.Length > 0) return msg;

                // For each order, get the order details
                const int batchSize = 100;
                var orderDetail = new List<OrderDetailForCVM>();
                for (int i = 0; i < OrderLst.Count; i += batchSize)
                {
                    var batchIds = OrderLst.Skip(i).Take(batchSize).Select(a => a.OrderID).ToList();

                    var listOrderID = string.Join(";", batchIds);
                    msg = DBM.GetList("usp_OrderDetail_GetListOrderByID", new { listOrderID }, out List<OrderDetailForCVM> item);
                    if (!string.IsNullOrEmpty(msg)) return msg;

                    orderDetail.AddRange(item);
                }
                var orderDetailDict = orderDetail.GroupBy(f => f.OrderID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var order in OrderLst)
                {
                    order.OrderDetail = orderDetailDict.ContainsKey(order.OrderID) ? orderDetailDict[order.OrderID] : new List<OrderDetailForCVM>();
                }

                result.Total = Total;
                result.Order = OrderLst;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetListOrderForManage(UserToken userToken, string? CustomerID, string? HeadChefID, string? DriverID, string? TextSearch, int pageSize, int currentPage, int Type, DateTime? StartDate, DateTime? EndDate, int Status, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {
                // Ko cho customer gọi api này
                if (userToken.RoleType == RoleType.HeadChef)
                {
                    HeadChefID = userToken.UserID.ToString();
                    DriverID = null; CustomerID = null;
                }
                else if (userToken.RoleType == RoleType.Driver)
                {
                    DriverID = userToken.UserID.ToString();
                    HeadChefID = null;
                }

                var parameters = new
                {
                    CustomerID,
                    HeadChefID,
                    DriverID,
                    TextSearch,
                    Type,
                    StartDate,
                    EndDate,
                    Status,
                    pageSize,
                    currentPage,
                };

                // Call the stored procedure to get the list of orders
                string msg = Common.Paging("usp_Order_GetListOrderForManager", parameters, out int Total, out List<OrderListForManage> OrderLst);
                if (!string.IsNullOrEmpty(msg)) return msg;

                // For each order, get the order details
                const int batchSize = 100;
                var orderDetail = new List<OrderDetailForCVM>();
                for (int i = 0; i < OrderLst.Count; i += batchSize)
                {
                    var batchIds = OrderLst.Skip(i).Take(batchSize).Select(a => a.OrderID).ToList();

                    var listOrderID = string.Join(";", batchIds);
                    msg = DBM.GetList("usp_OrderDetail_GetListOrderByID", new { listOrderID }, out List<OrderDetailForCVM> item);
                    if (!string.IsNullOrEmpty(msg)) return msg;

                    orderDetail.AddRange(item);
                }
                var orderDetailDict = orderDetail.GroupBy(f => f.OrderID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var order in OrderLst)
                {
                    order.OrderDetail = orderDetailDict.ContainsKey(order.OrderID) ? orderDetailDict[order.OrderID] : new List<OrderDetailForCVM>();
                }

                //foreach (var item in OrderLst)
                //{
                //    msg = DBM.GetList("usp_OrderDetail_GetListOrderByID", new { item.OrderID }, out List<OrderDetailForCVM> OrderDetail);
                //    if (!string.IsNullOrEmpty(msg)) return msg;
                //    item.OrderDetail = OrderDetail;
                //}

                // Set the result object with the order count and paginated orders
                result.Total = Total;
                result.Order = OrderLst;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string ConfirmOrder(UserToken userToken, ConfirmOrderVM input)
        {
            try
            {
                var status = input.IsCancel ? OrderStatus.Cancel : OrderStatus.Confirm;
                string msg = DBM.BulkMerge(new[] { new { input.OrderID, status, Notes = input.Reason } }.ToDataTable(), "Order");
                if (msg.Length > 0) return msg;

                // Thông báo cho Khách hàng


            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string AssignDriver(UserToken userToken, AssignDriverVM input)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { input }.ToDataTable(), "Order");
                if (msg.Length > 0) return msg;

                msg = DBM.GetOne("usp_Order_GetByID", new {input.OrderID}, out OrderDetailVM order);
                if (msg.Length > 0) return msg;

                if (order.Status == OrderStatus.Ready)
                {
                    _iNotificationService.AddNotification(new NotificationAddVM
                    {
                        UserID = new List<string> { input.DriverID },
                        Title = "Có đơn hàng sẵn sàng giao",
                        Content = $"Đơng hàng {order.OrderCode} đã sẵn sàng giao, vui long đến nhận và mang giao"
                    });
                }

                _hubContext.Clients.All.SendAsync("UpdateListOrder", "");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string ChangeStatus(UserToken userToken, string orderID, int Status)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { new { OrderID = orderID, Status } }.ToDataTable(), "Order");
                if (msg.Length > 0) return msg;

                if (Status == OrderStatus.Ready)
                {
                    msg = DBM.GetOne("usp_Order_GetByID", new { OrderID = orderID }, out OrderDetailVM order);
                    if (msg.Length > 0) return msg;

                    if (order.DriverID != null)
                    {
                        _iNotificationService.AddNotification(new NotificationAddVM
                        {
                            UserID = new List<string> { order.DriverID },
                            Title = "Có đơn hàng sẵn sàng giao",
                            Content = $"Đơng hàng {order.OrderCode} đã sẵn sàng giao, vui long đến nhận và mang giao"
                        });
                    }
                    else
                    {
                        _iNotificationService.AddNotification(new NotificationAddVM
                        {
                            UserID = new List<string> { "00000000-0000-0000-0000-000000001047" },
                            Title = "Có đơn hàng sẵn sàng giao",
                            Content = $"Vui lòng chọn lái xe và thông báo cho lái xe về đơn hàng {order.OrderCode} đã sẵn sàng giao"
                        });
                    }

                }

                _hubContext.Clients.All.SendAsync("UpdateListOrder", "");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string ConfirmComplele(UserToken userToken, ConfirmCompleleOrderVM input, int delivered)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { new { input.OrderID, Status = OrderStatus.Done, input.Notes, input.DeliveryNoteImage } }.ToDataTable(), "Order");
                if (msg.Length > 0) return msg;

                msg = DBM.BulkMerge(input.menus.ToDataTable(), "MenuOrder");
                if (msg.Length > 0) return msg;

                _hubContext.Clients.All.SendAsync("UpdateListOrder", "");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string CancelOrder(UserToken userToken, CancelOrderVM input)
        {
            try
            {
                if (input.OrderDate.Date < DateTime.Now.Date) return "Không thể hủy đơn hàng cũ".ToMessageForUser();

                // Cancel Order if has exist
                string msg = DBM.ExecStore("usp_Order_CancelOrderExisted", new { input.CustomerID, input.OrderDate, input.MealCateID });
                if (msg.Length > 0) return msg;

                msg = DBM.BulkCopy(new[] {new
                {
                    CancelOrderID = Guid.NewGuid().ToString(),
                    input.CustomerID,
                    input.OrderDate,
                    input.MealCateID,
                    IsCancel = false,
                    input.Notes,
                    CancelByID = userToken.UserID.ToString(),
                    CancelDate = DateTime.Now,
                } }.ToDataTable(), "CancelOrder");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string CheckIsCancel(UserToken userToken, string CustomerID, DateTime OrderDate, string? MealCateID, out bool isCancel)
        {
            isCancel = false;
            try
            {
                string msg = DBM.GetList("usp_Order_GetCancelOrderByDate", new { CustomerID, OrderDate, MealCateID }, out List<CancelOrderVM> result);
                if (msg.Length > 0) return msg;

                if (result != null) isCancel = true;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string UpdateOrder(UserToken userToken, UpdateOrderVM input)
        {
            try
            {
                var time = input.Orderdate - DateTime.Now;
                if (time.TotalHours < 24) return "Đã quá thời gianh, không thể chỉnh sửa đơn hàng. Vui long báo lại cho Admin.".ToMessageForUser();

                string msg = DBM.GetOne("usp_Order_GetInforToUpdate", new { input.OrderID }, out InforToUpdateOrderVM InforToOrder);
                if (msg.Length > 0) return msg;
                if (InforToOrder.Status > OrderStatus.Pending) return "Đơn hàng đã xác nhận, không thể chỉnh sửa".ToMessageForUser();

                DBM dbm = new DBM();
                dbm.BeginTransac();
                var OrderID = Guid.NewGuid().ToString();

                msg = DBM.ZBulkCopy(dbm, new[] { new
                {
                    input.OrderID,
                    input.Orderdate,
                    input.Orderdate.TimeOfDay,
                    Notes = input.Note,
                    input.Address,
                    input.PhoneNumber,
                } }.ToDataTable(), "Order");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                // Insert into MenuOrder
                msg = DBM.ZBulkCopy(dbm, new[] { new
                {
                    InforToOrder.MenuOrderID,
                    EstimatedQuantity = input.Quantity,
                    ActualQuantity = input.Quantity,
                    TotalPrice = input.Quantity * input.Price,
                    input.Price,
                } }.ToDataTable(), "MenuOrder");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string CancelSpecificOrder(UserToken userToken, CancelSpeOrderVM input)
        {
            try
            {
                string msg = GetDetailOrder(input.OrderID, out OrderDetailVM result);
                if (msg.Length > 0) return msg;

                if (result.OrderDate.Date > DateTime.Now.Date.AddDays(1) && result.Status != 1) return "Đã quá hạn hủy, Đơn hàng phải hủy trước ngày giao 1 ngày".ToMessageForUser();
                if (result.Status > 4) return "Không thể hủy đơn hàng".ToMessageForUser();

                msg = DBM.BulkMerge(new[] { new {
                    input.OrderID,
                    input.Notes,
                    Status = OrderStatus.Cancel,
                    CancelBy = userToken.UserID.ToString(),
                    CancelDate = DateTime.Now,
                } }.ToDataTable(), "Order");
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetListOrderForDriver(UserToken userToken, string? CustomerID, int pageSize, int currentPage, string? TextSearch, DateTime? StartDate, DateTime? EndDate, int Status, out dynamic result)
        {
            result = new ExpandoObject();
            try
            {

                var parameters = new
                {
                    CustomerID,
                    DriverID = userToken.UserID.ToString(),
                    StartDate,
                    EndDate,
                    TextSearch,
                    Status,
                    pageSize,
                    currentPage,
                };

                // Call the stored procedure to get the list of orders
                string msg = Common.Paging("usp_Order_GetListOrderForDriver", parameters, out int Total, out List<OrderListForManage> OrderLst);
                if (!string.IsNullOrEmpty(msg)) return msg;

                // For each order, get the order details
                const int batchSize = 100;
                var orderDetail = new List<OrderDetailForCVM>();
                for (int i = 0; i < OrderLst.Count; i += batchSize)
                {
                    var batchIds = OrderLst.Skip(i).Take(batchSize).Select(a => a.OrderID).ToList();

                    var listOrderID = string.Join(";", batchIds);
                    msg = DBM.GetList("usp_OrderDetail_GetListOrderByID", new { listOrderID }, out List<OrderDetailForCVM> item);
                    if (!string.IsNullOrEmpty(msg)) return msg;

                    orderDetail.AddRange(item);
                }
                var orderDetailDict = orderDetail.GroupBy(f => f.OrderID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var order in OrderLst)
                {
                    order.OrderDetail = orderDetailDict.ContainsKey(order.OrderID) ? orderDetailDict[order.OrderID] : new List<OrderDetailForCVM>();
                }

                result.Total = Total;
                result.Order = OrderLst;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }
    }
}
