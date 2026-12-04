using CateringMaster_Web.Constant;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http.Extensions;
using Microsoft.AspNetCore.Mvc;
using System.Drawing.Printing;
using System.Net.NetworkInformation;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class OrderController : Authentication
    {
        private readonly IOrderService _orderService;
        private readonly ICommonService _iCommonService;
        public OrderController(IOrderService orderService, IHttpContextAccessor httpContextAccessor, ICommonService iCommonService) : base(httpContextAccessor)
        {
            _orderService = orderService;
            _iCommonService = iCommonService;
        }

        /// <summary>
        /// Để có thể Order thì bắt buộc phải có tài khoản người đại diện
        /// </summary>
        /// <param name="OrderDate"></param>
        /// <returns></returns>
        [HttpGet("GetInforToOrder")]
        public Result GetInforToOrder(DateTime OrderDate)
        {
            string msg = _orderService.GetInforToOrder(userToken, OrderDate, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("CheckIsCancelOrder")]
        public Result CheckIsCancel(string CustomerID, DateTime OrderDate, string? MealCateID)
        {
            string msg = _orderService.CheckIsCancel(userToken, CustomerID, OrderDate, MealCateID, out bool isCancel);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return new { isCancel }.ToResultOk();
        }

        [HttpPost("CreateOrder")]
        public Result CreateOrder([FromBody] CreateOrderVM input)
        {
            string msg = _orderService.CreateOrder(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPut("UpdateOrderVM")]
        public Result UpdateOrder([FromBody] UpdateOrderVM input)
        {
            string msg = _orderService.UpdateOrder(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("ConfirmOrder")]
        public Result ConfirmOrder([FromBody] ConfirmOrderVM input)
        {
            string msg = _orderService.ConfirmOrder(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetListDriver")]
        public Result GetListDriver()
        {
            string msg = DBM.GetList("usp_Driver_GetList", out List<UserModel> dirvers);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return dirvers.ToResultOk();
        }

        [HttpPost("AssignDriver")]
        public Result AssignDriver([FromBody] AssignDriverVM input)
        {
            string msg = _orderService.AssignDriver(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("ConfirmCooking")]
        public Result ConfirmCooking(string orderID)
        {
            string msg = _orderService.ChangeStatus(userToken, orderID, OrderStatus.Cooking);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("ConfirmDelivering")]
        public Result ConfirmDelivering(string orderID)
        {
            string msg = _orderService.ChangeStatus(userToken, orderID, OrderStatus.Delivering);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("ConfirmDelivered")]
        public Result ConfirmDelivered(string orderID)
        {
            string msg = DBM.GetOne("usp_Order_GetByID", new { OrderID = orderID }, out OrderDetailVM order);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            int status = order.Status;

            if (status == OrderStatus.Pending) status = OrderStatus.Confirm;
            else if (status == OrderStatus.Cancel) return "Đơn hàng đã bị hủy.".ToResultError();
            else if (status == OrderStatus.Delivered) return "Đơn hàng đã giao thành công.".ToResultError();
            else status += 1;
            
            msg = _orderService.ChangeStatus(userToken, orderID, status);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("ChangeStatus")]
        public Result ChangeStatus([FromBody] ChangeOrderStatusVM input)
        {
            string msg = _orderService.ChangeStatus(userToken, input.orderID, input.Status);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("ConfirmComplele")]
        public Result ConfirmComplele([FromBody] ConfirmCompleleOrderVM input)
        {
           

            string msg = _orderService.ConfirmComplele(userToken, input, OrderStatus.Delivered);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpPost("CancelOrder")]
        public Result CancelOrder([FromBody] CancelOrderVM input)
        {
            string msg = _orderService.CancelOrder(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }
        
        [HttpPost("CancelSpecificOrder")]
        public Result CancelSpecificOrder([FromBody] CancelSpeOrderVM input)
        {
            string msg = _orderService.CancelSpecificOrder(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        /// <summary>
        /// Check have existed order of customer for this date
        /// </summary>
        /// <param name="OrderDate"></param>
        /// <returns></returns>
        [HttpGet("CheckContainOrder")]
        public Result CheckContainOrder(DateTime OrderDate)
        {
            string msg = _orderService.GetListOrderForCustomer(userToken, 1, 1, OrderDate, OrderDate, "", 0, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetListOrderForCustomer")]
        public Result GetListOrderForCustomer(int PageSize, int CurrentPage, DateTime? StartDate, DateTime? EndDate, string? TextSearch, int status)
        {
            string msg = _orderService.GetListOrderForCustomer(userToken, PageSize, CurrentPage, StartDate, EndDate,TextSearch, status, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetListOrderForHeadChef")]
        public Result GetListOrderForHeadChef(string? CustomerID, int PageSize, int CurrentPage, string? TextSearch, DateTime? StartDate, DateTime? EndDate, int status)
        {
            string msg = _orderService.GetListOrderForHeadChef(userToken, CustomerID, PageSize, CurrentPage, TextSearch, StartDate, EndDate, status, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetListOrderForDriver")]
        public Result GetListOrderForDriver(string? CustomerID, int PageSize, int CurrentPage, string? TextSearch, DateTime? StartDate, DateTime? EndDate, int status)
        {
            string msg = _orderService.GetListOrderForDriver(userToken, CustomerID, PageSize, CurrentPage, TextSearch, StartDate, EndDate, status, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetListOrderForManage")]
        public Result GetListOrderForManage(string? CustomerID, string? HeadChefID, string? DriverID, string? TextSearch, int PageSize, int CurrentPage, int Type, DateTime? StartDate, DateTime? EndDate, int status)
        {
            string msg = _orderService.GetListOrderForManage(userToken, CustomerID, HeadChefID, DriverID, TextSearch, PageSize, CurrentPage, Type, StartDate, EndDate, status, out object result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("GetDetailOrder")]
        public Result GetDetailOrder(string OrderID)
        {
            string msg = _orderService.GetDetailOrder(OrderID, out OrderDetailVM result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [HttpGet("PrintDeliveryNote")]
        public Result PrintDeliveryNote(string OrderID)
        {
            string msg;
            try
            {
                msg = _orderService.GetDetailOrder(OrderID, out OrderDetailVM result);
                if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

                var html = _iCommonService.RenderAsync(templateFileName: $"DeliveryNote", result).Result;
                if (string.IsNullOrEmpty(html)) return Log.ProcessError("Có lỗi trong quá trình đọc dữ liệu".ToMessageForUser()).ToResultError();

                return html.ToResultOk();
            }
            catch (Exception ex)
            {
                return Log.ProcessError(ex.Message + "--Stacktrace: " + ex.StackTrace).ToResultError();
            }
        }
    }
}
