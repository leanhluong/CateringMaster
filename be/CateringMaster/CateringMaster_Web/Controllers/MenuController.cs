using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class MenuController : Authentication
    {
        private readonly IMenuService _iMenuService;

        public MenuController(IMenuService iMenuService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iMenuService = iMenuService;
        }

        [HttpGet("GetListMenuGroup")]
        public Result GetListMenuGroup(string CustomerID)
        {
            string msg = _iMenuService.GetListMenuGroup(CustomerID, out List<MenuGroupVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetListMenuCateByCustomer")]
        public Result GetListMenuCateByCustomer(string CustomerID, int MenuGroupID)
        {
            string msg = DBM.GetList("usp_Menu_GetListMenuCateByCus", new { CustomerID, MenuGroupID }, out List<MenuCateVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetListMenuCate")]
        public Result GetListMenuCate()
        {
            string msg = DBM.GetList("usp_Menu_GetListMenuCate", out List<MenuCateVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetListSubMenuCateByParentID")]
        public Result GetListMenuCate(int MenuCateID, double Price)
        {
            string msg = DBM.GetList("usp_MenuCate_GetListSubMenuCate", new { MenuCateID, Price }, out List<SubMenuCateVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.Select(a => new { a.SubMenuCateID, a.SubMenuCateName, a.MinValue, a.MaxValue }).ToList().ToResultOk();
        }

        [HttpGet("GetDishCateByMenuType")]
        public Result GetDishCateByMenuType(int MenuCateID)
        {
            string msg = DBM.GetList("usp_Dish_GetDishCateByMenuType", new { MenuCateID }, out List<DishCategoryVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPost("CreateMenu")]
        public Result CreateWeeklyMenu([FromBody] MenuInsertVM menus)
        {
            string msg = _iMenuService.InsertMenu(userToken, menus, out DailyMenuVM menu);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return menu.ToResultOk();
        }

        [HttpPost("SaveWeeklyMenu")]
        public Result SaveWeeklyMenu(SaveWeeklyMenuVM input)
        {
            string msg = _iMenuService.SaveWeeklyMenu(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpGet("GetListMenuItem")]
        public Result GetListMenuItem(int CategoryID, string? Name)
        {
            string msg = _iMenuService.GetListMenuItem(CategoryID, Name, out List<DishVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        //[HttpGet("GetListWeeklyMenu")]
        //public Result GetListWeeklyMenu(string? CustomerID, DateTime date, int Status, int PageSize, int CurrentPage)
        //{
        //    var input = new SearchWeekMenuVM
        //    {
        //        CustomerID = CustomerID,
        //        Status = Status,
        //        StartDate = date,
        //        PageSize = PageSize,
        //        CurrentPage = CurrentPage
        //    };
        //    string msg = _iMenuService.GetListWeeklyMenu(input, out object results);
        //    if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

        //    return results.ToResultOk();
        //}

        [HttpGet("GetMenuDetailByWeekMenuID")]
        public Result GetMenuDetailByWeekMenuID(string WeeklyMenuID)
        {
            string msg = _iMenuService.GetMenuDetailByWeekMenuID(userToken, WeeklyMenuID, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetMenuWeekDetail")]
        public Result GetMenuDetail(string? CustomerID, DateTime StartDate)
        {
            SearchMenuVM input = new SearchMenuVM()
            {
                CustomerID = CustomerID,
                StartDate = StartDate
            };
            string msg = _iMenuService.GetMenuWeekDetail(userToken, input, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetMenu")]
        public Result GetMenu(string MenuID)
        {
            string msg = _iMenuService.GetMenu(userToken, MenuID, out DailyMenuVM results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetMenuWeekDetailForCustomer")]
        public Result GetMenuWeekDetailForCustomer(DateTime StartDate)
        {
            string msg = _iMenuService.GetMenuWeekDetailForCustomer(userToken, StartDate, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPost("ConfirmMenu")]
        public Result ConfirmMenu([FromBody] ConfirmMenuVM input)
        {
            try
            {
                string msg = _iMenuService.ConfirmMenu(userToken, input);
                if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

                return "OK".ToResultOk();
            }
            catch (Exception ex)
            {
                return ex.Message.ToResultError();
            }
        }

        [HttpPost("ConfirmMenuOrder")]
        public Result ConfirmMenuOrder([FromBody] ConfirmOrderVM input)
        {
            try
            {
                string msg = _iMenuService.ConfirmMenuOrder(userToken, input);
                if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

                return "OK".ToResultOk();
            }
            catch (Exception ex)
            {
                return ex.Message.ToResultError();
            }
        }

        [HttpPost("CancelMenu")]
        public Result CancelMenu([FromBody] CancelMenuVM input)
        {
            try
            {
                string msg = _iMenuService.CancelMenu(userToken, input);
                if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

                return "OK".ToResultOk();
            }
            catch (Exception ex)
            {
                return ex.Message.ToResultError();
            }
        }


        [HttpPost("NoteMenuDish")]
        public Result NoteMenuDish([FromBody] NoteDisMenuVM input)
        {
            try
            {
                string msg = _iMenuService.NoteMenuDish(userToken, input);
                if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

                return "OK".ToResultOk();
            }
            catch (Exception ex)
            {
                return ex.Message.ToResultError();
            }
        }

        [HttpPut("UpdateMenu")]
        public Result UpdateMenu([FromBody] MenuUpdateVM menus)
        {
            string msg = _iMenuService.UpdateMenu(userToken, menus);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Update Menu successfull".ToResultOk();
        }

        [HttpPut("UpdateMenuOrder")]
        public Result UpdateMenuOrder([FromBody] MenuUpdateVM menus)
        {
            string msg = _iMenuService.UpdateMenuOrder(userToken, menus);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Update Menu successfull".ToResultOk();
        }

        [HttpGet("GetListCustomerByHeadChef")]
        public Result GetListCustomerByHeadChef(string? TextSearch, int PageSize, int CurrentPage)
        {
            string msg = _iMenuService.GetListCustomerByHeadChef(userToken, TextSearch, PageSize, CurrentPage, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpPost("AddMenuCategory")]
        public Result AddMenuCategory(MenuCateAddVM input)
        {
            string msg = _iMenuService.AddMenuCategory(input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpPost("AddSubMenuCategory")]
        public Result AddSubMenuCategory(SubMenuCateAddVM input)
        {
            string msg = _iMenuService.AddSubMenuCategory(input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpGet("GetListMenuCateForSetting")]
        public Result GetListMenuCategory(int MenuCateID)
        {
            string msg = _iMenuService.GetListMenuCategory(MenuCateID, out List<SubMenuCateVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetDetailMenuCateForSetting")]
        public Result GetDetailMenuCateForSetting(int SubMenuCateID)
        {
            string msg = _iMenuService.GetDetailMenuCateForSetting(SubMenuCateID, out SubMenuCateVM results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpPut("UpdateSubMenuCategory")]
        public Result UpdateSubMenuCategory(SubMenuCateUpdateVM input)
        {
            string msg = _iMenuService.UpdateSubMenuCategory(input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpDelete("DeleteMenuCategory")]
        public Result DeleteMenuCategory(int MenuCateID)
        {
            string msg = _iMenuService.DeleteMenuCategory(MenuCateID);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpDelete("DeleteSubMenuCategory")]
        public Result DeleteSubMenuCategory(int SubMenuCateID)
        {
            string msg = _iMenuService.DeleteSubMenuCategory(SubMenuCateID);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "Oke".ToResultOk();
        }

        [HttpGet("GetListDishCateByMenuCate")]
        public Result GetListDishCateByMenuCate(int MenuCateID)
        {
            string msg = DBM.GetList("usp_DishCate_GetListByMenuCate", new { MenuCateID }, out List<DishCategoryVM> results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }
    }
}
