using CateringMaster_Web.Constant;
using CateringMaster_Web.Hubs;
using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels.Order;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.SignalR;
using System.Drawing.Printing;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface IMenuService
    {
        string InsertMenu(UserToken userToken, MenuInsertVM menus, out DailyMenuVM menu);
        string GetListMenuItem(int CategoryID, string name, out List<DishVM> results);
        string GetMenuWeekDetail(UserToken userToken, SearchMenuVM input, out dynamic results);
        string GetMenuWeekDetailForCustomer(UserToken userToken, DateTime StartDate, out dynamic results);
        string ConfirmMenu(UserToken userToken, ConfirmMenuVM input);
        string CancelMenu(UserToken userToken, CancelMenuVM input);
        string UpdateMenu(UserToken userToken, MenuUpdateVM menus);
        string GetListCustomerByHeadChef(UserToken userToken, string? textSearch, int pageSize, int currentPage, out dynamic result);
        string GetListMenuGroup(string customerID, out List<MenuGroupVM> results);
        string GetListWeeklyMenu(SearchWeekMenuVM searchWeekMenuVM, out dynamic results);
        string GetMenuDetailByWeekMenuID(UserToken userToken, string weeklyMenuID, out dynamic results);
        string SaveWeeklyMenu(UserToken userToken, SaveWeeklyMenuVM input);
        string NoteMenuDish(UserToken userToken, NoteDisMenuVM input);
        string GetMenu(UserToken userToken, string menuID, out DailyMenuVM results);
        string AddMenuCategory(MenuCateAddVM input);
        string AddSubMenuCategory(SubMenuCateAddVM input);
        string GetListMenuCategory(int MenuCateID, out List<SubMenuCateVM> results);
        string UpdateSubMenuCategory(SubMenuCateUpdateVM input);
        string DeleteSubMenuCategory(int menuCateID);
        string DeleteMenuCategory(int menuCateID);
        string GetDetailMenuCateForSetting(int subMenuCateID, out SubMenuCateVM results);
        string UpdateMenuOrder(UserToken userToken, MenuUpdateVM menus);
        string ConfirmMenuOrder(UserToken userToken, ConfirmOrderVM input);
    }
    public class MenuService : IMenuService
    {
        private readonly INotificationService _iNotificationService;
        private readonly IEmailService _iEmailService;
        private readonly IHubContext<ServerHub> _hubContext;
        public MenuService(INotificationService iNotificationService, IEmailService iEmailService, IHubContext<ServerHub> hubContext)
        {
            _iNotificationService = iNotificationService;
            _iEmailService = iEmailService;
            _hubContext = hubContext;
        }
        public string InsertMenu(UserToken userToken, MenuInsertVM menus, out DailyMenuVM menu)
        {
            menu = new DailyMenuVM();
            DBM dbm = new DBM();
            string msg = "";

            // Kiểm tra KH có hợp đồng chưa và có ca ăn đó ko
            msg = DBM.GetOne("usp_Contract_CheckExistMenuGroup", new { menus.CustomerID, menus.MenuGroupID, menus.MenuDate }, out object contract);
            if (msg.Length > 0) return msg;
            if (contract == null) return "Khách hàng hiện tại không có hợp đồng hay loại menu phù hợp".ToMessageForUser();

            // Kiểm tra menu đã tồn tại hay chưa
            msg = DBM.GetOne("usp_Menu_GetMenu", new { menus.CustomerID, menus.MenuDate, menus.MenuGroupID }, out menu);
            if (msg.Length > 0) return msg;
            if (menu != null) return "Menu đã tồn tại".ToMessageForUser();

            string WeeklyMenuID = Guid.NewGuid().ToString();
            var FromDate = menus.MenuDate.AddDays(-(int)menus.MenuDate.DayOfWeek + (int)DayOfWeek.Monday);

            msg = DBM.GetOne("usp_WeekMenu_GetDetail", new { menus.CustomerID, StartDate = FromDate, EndDate = FromDate.AddDays(6), IsDraft = 1 }, out WeekMenuVM weekMenu);
            if (msg.Length > 0) return msg;

            //if (weekMenu != null && weekMenu.Status == WeekMenuStatus.Confirm)
            //    return $"Đã tạo Menu cho tuần {FromDate.ToString("dd/MM")}-{FromDate.AddDays(6).ToString("dd/MM")}".ToMessageForUser();

            dbm.BeginTransac();
            if (weekMenu == null)
            {
                msg = DBM.BulkCopy(new[] { new { WeeklyMenuID, FromDate, ToDate = FromDate.AddDays(6), Status = WeekMenuStatus.Pending, menus.CustomerID, IsDraft = true } }.ToDataTable(), "WeeklyMenu");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }
            }

            var MenuID = Guid.NewGuid().ToString();
            msg = DBM.ZBulkCopy(dbm, new[]{ new
                {
                    MenuID,
                    menus.MenuDate,
                    menus.MenuGroupID,
                    menus.MenuCateID,
                    CreatedBy = userToken.UserID.ToString(),
                    CreatedDate = DateTime.Now,
                    WeeklyMenuID = weekMenu == null ? WeeklyMenuID : weekMenu.WeeklyMenuID,
                    IsDraft = true,
                } }.ToDataTable(), "Menu");
            if (msg.Length > 0)
            {
                dbm.RollBackTransac();
                return msg;
            }

            // Insert vào bảng MenuItem
            msg = DBM.ZBulkCopy(dbm, menus.MenuItems.Select(a => new { MenuItemID = Guid.NewGuid().ToString(), MenuID, a.DishID, a.DishCategoryID }).ToList().ToDataTable(), "MenuItem");
            if (msg.Length > 0)
            {
                dbm.RollBackTransac();
                return msg;
            }

            dbm.CommitTransac();

            return "";
        }

        public string GetListMenuItem(int CategoryID, string name, out List<DishVM> results)
        {
            string msg = DBM.GetList("usp_MenuItem_GetList", new { CategoryID, name }, out results);
            if (msg.Length > 0) return msg;

            return "";
        }

        public string GetMenuWeekDetail(UserToken userToken, SearchMenuVM input, out dynamic results)
        {
            results = new ExpandoObject();
            string msg = "";
            try
            {
                msg = DBM.GetOne("usp_WeekMenu_GetDetail", new { input.CustomerID, input.StartDate, input.EndDate, IsDraft = 1 }, out WeekMenuVM weekMenu);
                if (msg.Length > 0) return msg;

                msg = DBM.GetList("usp_Menu_GetListWeekMenu", new { input.CustomerID, input.StartDate, input.EndDate, IsDraft = 1 }, out List<DailyMenuVM> menu);
                if (msg.Length > 0) return msg;

                var batchIds = menu.Select(a => a.MenuID).ToList();

                var listMenuID = string.Join(";", batchIds);
                msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID, IsCus = false }, out List<MenuItemVM> item);
                if (msg.Length > 0) return msg;

                var orderDetailDict = item.GroupBy(f => f.MenuID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var order in menu)
                {
                    order.MenuItems = orderDetailDict.ContainsKey(order.MenuID) ? orderDetailDict[order.MenuID] : new List<MenuItemVM>();
                }

                results.ExistNotes = item.Count(a => a.Notes != null) > 0;
                results.ListMenu = menu;
                results.WeeklyMenu = weekMenu;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }
        public string GetMenuWeekDetailForCustomer(UserToken userToken, DateTime StartDate, out dynamic results)
        {
            results = new ExpandoObject();
            string msg = "";
            try
            {
                var CustomerID = userToken.CustomerID?.ToString();
                msg = DBM.GetOne("usp_WeekMenu_GetDetail", new { CustomerID, StartDate, EndDate = StartDate.AddDays(6), IsDraft = 0 }, out WeekMenuVM weekMenu);
                if (msg.Length > 0) return msg;

                msg = DBM.GetList("usp_Menu_GetListWeekMenu", new { CustomerID, StartDate, EndDate = StartDate.AddDays(6), IsDraft = 0 }, out List<DailyMenuVM> menu);
                if (msg.Length > 0) return msg;

                var batchIds = menu.Select(a => a.MenuID).ToList();

                var listMenuID = string.Join(";", batchIds);
                msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID, IsCus = true }, out List<MenuItemVM> item);
                if (msg.Length > 0) return msg;

                var orderDetailDict = item.GroupBy(f => f.MenuID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var order in menu)
                {
                    order.MenuItems = orderDetailDict.ContainsKey(order.MenuID) ? orderDetailDict[order.MenuID] : new List<MenuItemVM>();
                }

                results.ExistNotes = item.Count(a => a.Notes != null) > 0;
                results.ListMenu = menu;
                results.WeeklyMenu = weekMenu;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string ConfirmMenu(UserToken userToken, ConfirmMenuVM input)
        {
            string msg = "";
            try
            {
                msg = DBM.GetList("usp_Order_GetInforToCreateOrderAuto", new { input.WeeklyMenuID }, out List<ListInsertOrderAutoVM> insertOrders);
                if (msg.Length > 0) return msg;

                var dbm = new DBM();
                dbm.BeginTransac();

                msg = DBM.ZBulkMerge(dbm, new[] { new { input.WeeklyMenuID, Status = WeekMenuStatus.Confirm } }.ToDataTable(), "WeeklyMenu");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ExecStore("usp_WeeklyMenu_Confirm", new { input.WeeklyMenuID });
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                //Auto CreateOrder
                var groups = insertOrders.GroupBy(a => new { a.MealCateID, a.CustomerID, a.CustomerCode, a.HeadChefID, a.OrderDate, a.NumOrders }, a => new { a.MenuID, a.MealShiftID, a.EstimatedQuantity, a.Price });

                var orders = groups.Select((a, Index) => new
                {
                    OrderID = Guid.NewGuid().ToString(),
                    a.Key.MealCateID,
                    a.Key.CustomerID,
                    a.Key.CustomerCode,
                    a.Key.HeadChefID,
                    a.Key.OrderDate,
                    NumOrder = a.Key.NumOrders + Index + 1,
                    MenuOrder = a.Select(x => new
                    {
                        x.MenuID,
                        x.MealShiftID,
                        x.EstimatedQuantity,
                        x.Price,
                    }).ToList()
                }).ToList();

                msg = DBM.ZBulkCopy(dbm, orders.Select((a, index) => new
                {
                    a.OrderID,
                    a.MealCateID,
                    a.CustomerID,
                    OrderCode = $"{a.CustomerCode}-{a.OrderDate.ToString("MMyy")}-{a.NumOrder.ToString("D4")}",
                    a.HeadChefID,
                    a.OrderDate,
                    Status = OrderStatus.Pending,
                    Type = 1,
                }).OrderBy(a => a.OrderDate).ToList().ToDataTable(), "Order");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                var cus = insertOrders.First();
                msg = DBM.ZBulkMerge(dbm, new[] { new { cus.CustomerID, NumOrders = cus.NumOrders + groups.Count() } }.ToDataTable(), "Customer");

                msg = DBM.ZBulkCopy(dbm, orders.SelectMany(order => order.MenuOrder.Select(menuOrder => new
                {
                    MenuOrderID = Guid.NewGuid().ToString(),
                    order.OrderID,
                    order.CustomerID,
                    menuOrder.MenuID,
                    menuOrder.MealShiftID,
                    menuOrder.EstimatedQuantity,
                    menuOrder.Price,
                })).ToList().ToDataTable(), "MenuOrder");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                _hubContext.Clients.All.SendAsync("UpdateListCusForHC", insertOrders.First().HeadChefID);
                dbm.CommitTransac();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }


            // Log history
            msg = Log.WriteHistoryLog($"[Confirm Menu] successfull", input.WeeklyMenuID, userToken.UserID.ToString(), userToken.IpAddress);
            if (msg.Length > 0) return msg;
            // Add Notifications

            return "";
        }

        public string CancelMenu(UserToken userToken, CancelMenuVM input)
        {
            string msg = "";
            try
            {
                msg = DBM.BulkMerge(new[] { new { input.WeeklyMenuID, Status = WeekMenuStatus.Cancel, input.Notes } }.ToDataTable(), "WeeklyMenu");
                if (msg.Length > 0) return msg;

                msg = DBM.ExecStore("usp_MenuItem_SaveNotes", new { input.WeeklyMenuID });
                if (msg.Length > 0) return msg;

                msg = DBM.GetOne("usp_WeekMenu_GetDetailByWeekMenuID", new { input.WeeklyMenuID }, out WeekMenuVM weekMenu);
                if (msg.Length > 0) return msg;

                // Add Notifications
                _iNotificationService.AddNotification(new NotificationAddVM
                {
                    UserID = new List<string> { weekMenu.HeadchefID },
                    Title = "Thực đơn bị từ chối",
                    Content = $"Thực đơn tuần {weekMenu.FromDate.ToString("dd/MM")}-{weekMenu.ToDate.ToString("dd/MM/yyyy")} của khách hàng {weekMenu.CompanyName} muốn thay đổi.",
                    RedirectUrl = "",
                    Type = 1
                });
                _hubContext.Clients.All.SendAsync("UpdateListCusForHC", weekMenu.HeadchefID);
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string UpdateMenu(UserToken userToken, MenuUpdateVM menu)
        {
            try
            {
                string msg = "";
                msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID = menu.MenuID, IsCus = false }, out List<MenuItemVM> menuItems);
                if (msg.Length > 0) return msg;

                DBM dbm = new DBM();
                dbm.BeginTransac();

                msg = DBM.ZBulkMerge(dbm, new[] { new { menu.MenuID, menu.MenuCateID } }.ToDataTable(), "Menu");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                var oldMenuItem = menuItems.Select(a => a.MenuItemID).ToList();
                var newMenuItem = menu.MenuItems.Select(a => a.MenuItemID).ToList();
                msg = DBM.ZBulkDelete(dbm, oldMenuItem.Except(newMenuItem).Select(a => new { MenuItemID = a }).ToList().ToDataTable(), "MenuItem");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkMerge(dbm, menu.MenuItems.Select(a => new { a.MenuItemID, a.DishID, menu.MenuID, a.DishCategoryID }).ToList().ToDataTable(), "MenuItem");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetListCustomerByHeadChef(UserToken userToken, string? TextSearch, int pageSize, int currentPage, out dynamic result)
        {
            result = new ExpandoObject();
            var FromDate = DateTime.Now;
            switch (DateTime.Now.DayOfWeek)
            {
                case DayOfWeek.Monday:
                    break;
                case DayOfWeek.Tuesday:
                    FromDate = DateTime.Now.AddDays(-1);
                    break;
                case DayOfWeek.Sunday:
                    FromDate = DateTime.Now.AddDays(1);
                    break;
                default:
                    FromDate = DateTime.Now.AddDays(7 - (int)DateTime.Now.DayOfWeek + (int)DayOfWeek.Monday);
                    break;
            }

            string msg = DBM.GetList("usp_Customer_GetListByHeadChef", new { TextSearch, HeadChefId = userToken.UserID, FromDate }, out List<CusByHeadChefVM> customers);
            if (msg.Length > 0) return msg;

            result.Total = customers.Count;
            result.customers = Common.Paging(customers, pageSize, currentPage);

            return "";
        }

        public string GetListMenuGroup(string customerID, out List<MenuGroupVM> results)
        {
            results = new List<MenuGroupVM>();

            string msg = DBM.GetList("usp_Menu_GetListGroupMenuByCustomer", new { customerID }, out results);
            if (msg.Length > 0) return msg;

            if (results == null) return "Không thể tạo menu cho Khách hàng, vui long báo cho quản lý để kiểm tra hợp đồng".ToMessageForUser();

            return "";
        }

        public string GetListWeeklyMenu(SearchWeekMenuVM input, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = DBM.Paging("usp_WeekMenu_GetList", input, out int Total, out List<WeekMenuVM> weekMenu);
                if (msg.Length > 0) return msg;

                results.Total = Total;
                results.WeekMenu = weekMenu;
            }
            catch (Exception ex)
            {
                return ex.StackTrace;
            }
            return "";
        }

        public string GetMenuDetailByWeekMenuID(UserToken userToken, string weeklyMenuID, out dynamic results)
        {
            results = new ExpandoObject();
            string msg = "";
            try
            {
                msg = DBM.GetOne("usp_WeekMenu_GetDetailByWeekMenuID", new { weeklyMenuID }, out WeekMenuVM weekMenu);
                if (msg.Length > 0) return msg;

                msg = DBM.GetList("usp_Menu_GetListWeekMenuByWeekMenuID", new { weeklyMenuID }, out List<DailyMenuVM> menu);
                if (msg.Length > 0) return msg;

                foreach (var item in menu)
                {
                    msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID = item.MenuID, IsCus = false }, out List<MenuItemVM> menuItems);
                    if (msg.Length > 0) return msg;
                    item.MenuItems = menuItems;
                }

                results.ListMenu = menu;
                results.WeeklyMenu = weekMenu;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string SaveWeeklyMenu(UserToken userToken, SaveWeeklyMenuVM input)
        {
            try
            {
                var FromDate = input.Date.AddDays(-(int)input.Date.DayOfWeek + (int)DayOfWeek.Monday);
                string msg = DBM.GetOne("usp_WeekMenu_GetDetail", new { input.CustomerID, StartDate = FromDate, EndDate = FromDate.AddDays(6), IsDraft = true }, out WeekMenuVM weekMenu);
                if (msg.Length > 0) return msg;

                if (weekMenu == null)
                    return $"Không có Menu cho tuần {FromDate.ToString("dd/MM")}-{FromDate.AddDays(6).ToString("dd/MM")}".ToMessageForUser();

                msg = DBM.BulkMerge(new[] { new { weekMenu.WeeklyMenuID, Status = WeekMenuStatus.Pending } }.ToDataTable(), "WeeklyMenu");
                if (msg.Length > 0) return msg;

                msg = DBM.ExecStore("usp_WeekMenu_Confirm", new { weekMenu.WeeklyMenuID });
                if (msg.Length > 0) return msg;

                _iNotificationService.AddNotification(new NotificationAddVM
                {
                    UserID = new List<string> { input.CustomerID },
                    Title = $"Thực đơn tuần mới",
                    Content = $"Thực đơn tuần {FromDate.ToString("dd/MM")}-{FromDate.AddDays(6).ToString("dd/MM/yyyy")} đã được cập nhật, vui lòng vào kiểm tra và xác nhận.",
                    RedirectUrl = "",
                    Type = 1
                });
                _hubContext.Clients.All.SendAsync("SaveWeekMenu", input.CustomerID);
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string NoteMenuDish(UserToken userToken, NoteDisMenuVM input)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { new { input.MenuItemID, input.Notes, IsDraft = true } }.ToDataTable(), "MenuItem");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string GetMenu(UserToken userToken, string menuID, out DailyMenuVM results)
        {
            results = new DailyMenuVM();
            string msg = "";
            try
            {
                msg = DBM.GetOne("usp_Menu_GetDetailMenu", new { menuID }, out results);
                if (msg.Length > 0) return msg;


                msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID = menuID, IsCus = false }, out List<MenuItemVM> menuItems);
                if (msg.Length > 0) return msg;
                results.MenuItems = menuItems;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string AddMenuCategory(MenuCateAddVM input)
        {
            try
            {
                string msg = DBM.GetList("usp_Menu_GetListMenuCate", out List<MenuCateVM> results);
                if (msg.Length > 0) return msg;

                if (results.Any(a => a.MenuCateName == input.Name)) return "Tên loại thực đơn đã tồn tại.".ToMessageForUser();

                msg = DBM.BulkCopy(new[] { new { MenuCateName = input.Name, IsDelete = false } }.ToDataTable(), "MenuCategory");
                if (msg.Length > 0) return msg;
            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string AddSubMenuCategory(SubMenuCateAddVM input)
        {
            try
            {
                if (input.MenuDishCates.Sum(a => a.Ratio) != 100)
                    return "Tổng tỉ lệ tiền phải bằng 100%.".ToMessageForUser();

                string msg = DBM.GetOne("usp_MenuCategory_CheckExist", new
                {
                    MenuCateName = input.Name,
                    ParentID = input.MenuCateID,
                }, out object exist);
                if (msg.Length > 0) return msg;
                if (exist != null) return "Loại thực đơn đã tồn tại.".ToMessageForUser();

                msg = DBM.GetOne("usp_MenuCategory_GetIDMenuCategoryInserted", new
                {
                    MenuCateName = input.Name,
                    ParentID = input.MenuCateID,
                    input.MinValue,
                    input.MaxValue,
                    IsDelete = false
                }, out object SubMenuCateID);
                if (msg.Length > 0) return msg;

                msg = DBM.BulkCopy(input.MenuDishCates.Select(a => new
                {
                    MenuCateID = SubMenuCateID,
                    a.DishCategoryID,
                    a.Ratio,
                    a.Quantity
                }).ToList().ToDataTable(), "p_Menu_DishCategory");
                if (msg.Length > 0) { DBM.BulkDelete(new[] { new { MenuCateID = SubMenuCateID } }.ToDataTable(), "MenuCategory"); return msg; }

            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }

        public string GetListMenuCategory(int MenuCateID, out List<SubMenuCateVM> results)
        {
            results = new List<SubMenuCateVM>();

            try
            {
                string msg = DBM.GetList("usp_MenuCate_GetListSubMenuCate", new { MenuCateID, Price = 0 }, out results);
                if (msg.Length > 0) return msg;

                var listMenuCateID = string.Join(";", results.Select(a => a.SubMenuCateID).ToList());
                msg = DBM.GetList("usp_MenuDishCate_GetList", new { listMenuCateID }, out List<MenuDishCateVM> menuDishCates);
                if (msg.Length > 0) return msg;

                var menuDishCatesDic = menuDishCates.GroupBy(a => a.SubMenuCateID).ToDictionary(g => g.Key, g => g.ToList());
                foreach (var subMenuCate in results)
                {
                    subMenuCate.MenuDishCates = menuDishCatesDic.ContainsKey(subMenuCate.SubMenuCateID) ? menuDishCatesDic[subMenuCate.SubMenuCateID] : new List<MenuDishCateVM>();
                }
            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string UpdateSubMenuCategory(SubMenuCateUpdateVM input)
        {
            try
            {
                string msg = DBM.GetList("usp_MenuDishCate_GetList", new { listMenuCateID = input.SubMenuCateID }, out List<MenuDishCateVM> menuDishCates);
                if (msg.Length > 0) return msg;

                var dbm = new DBM();
                dbm.BeginTransac();

                if (input.MenuDishCates.Sum(a => a.Ratio) != 100)
                    return "Tổng tỉ lệ tiền phải bằng 100%.".ToMessageForUser();

                msg = DBM.ZBulkMerge(dbm, new[] {new
                {
                    MenuCateID = input.SubMenuCateID,
                    MenuCateName = input.SubMenuCateName,
                    input.MinValue,
                    input.MaxValue,
                } }.ToDataTable(), "MenuCategory");
                if (msg.Contains("Violation of UNIQUE KEY")) { dbm.RollBackTransac(); return "Tên loại menu đã tồn tại.".ToMessageForUser(); }
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                msg = DBM.ZBulkDelete(dbm, menuDishCates.Select(a => new { a.ID }).ToList().ToDataTable(), "p_Menu_DishCategory");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }


                msg = DBM.ZBulkCopy(dbm, input.MenuDishCates.Select(a => new
                {
                    MenuCateID = input.SubMenuCateID,
                    a.DishCategoryID,
                    a.Ratio,
                    a.Quantity
                }).ToList().ToDataTable(), "p_Menu_DishCategory");
                if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }

                dbm.CommitTransac();
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }

        public string DeleteSubMenuCategory(int SubMenuCateID)
        {
            string msg = DBM.BulkMerge(new[] { new { MenuCateID = SubMenuCateID, IsDelete = true } }.ToDataTable(), "MenuCategory");
            if (msg.Length > 0) return msg;

            return "";
        }

        public string DeleteMenuCategory(int menuCateID)
        {
            try
            {
                string msg = DBM.GetList("usp_MenuCate_GetListSubMenuCate", new { MenuCateID = menuCateID, Price = 0 }, out List<SubMenuCateVM> results);
                if (msg.Length > 0) return msg;

                var listDelete = new List<int>
                 {
                     menuCateID,
                 };
                listDelete.AddRange(results.Select(a => a.SubMenuCateID).ToList());

                msg = DBM.BulkMerge(listDelete.Select(a => new { MenuCateID = a, IsDelete = true }).ToList().ToDataTable(), "MenuCategory");
                if (msg.Length > 0) return msg;
            }
            catch (Exception ex) { return ex.Message; }
            return "";
        }

        public string GetDetailMenuCateForSetting(int subMenuCateID, out SubMenuCateVM results)
        {
            results = new SubMenuCateVM();

            try
            {
                string msg = DBM.GetOne("usp_MenuCate_GetDetailMenuCate", new { subMenuCateID }, out results);
                if (msg.Length > 0) return msg;

                var listMenuCateID = results.SubMenuCateID;
                msg = DBM.GetList("usp_MenuDishCate_GetList", new { listMenuCateID }, out List<MenuDishCateVM> menuDishCates);
                if (msg.Length > 0) return msg;

                results.MenuDishCates = menuDishCates;
            }
            catch (Exception ex) { return ex.Message; }

            return "";
        }

        public string UpdateMenuOrder(UserToken userToken, MenuUpdateVM menu)
        {
            try
            {
                string msg = "";
                msg = DBM.GetList("usp_MenuItem_GetListByMenu", new { listMenuID = menu.MenuID, IsCus = false }, out List<MenuItemVM> menuItems);
                if (msg.Length > 0) return msg;

                DBM dbm = new DBM();
                dbm.BeginTransac();

                if (menu.MenuCateID != null && menu.MenuCateID != 0)
                {
                    msg = DBM.ZBulkMerge(dbm, new[] { new { menu.MenuID, menu.MenuCateID } }.ToDataTable(), "Menu");
                    if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }
                }

                foreach (var item in menu.MenuItems)
                {
                    if (menuItems.Any(a => a.MenuItemID == item.MenuItemID && a.DishId != item.DishID))
                    {
                        msg = DBM.ExecStore("usp_MenuItem_Update", new 
                        {
                            item.MenuItemID,
                            item.DishID,
                            item.Note,
                            UpdateBy = userToken.UserID.ToString(),
                        });
                        if (msg.Length > 0) { dbm.RollBackTransac(); return msg; }
                    }
                }

                dbm.CommitTransac();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string ConfirmMenuOrder(UserToken userToken, ConfirmOrderVM input)
        {
            try
            {
                string msg = DBM.ExecStore("usp_MenuOrder_Confirm", new { input.OrderID });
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
