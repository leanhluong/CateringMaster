using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.CustomerVM;
using CateringMaster_Web.ViewModels.MenuVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Drawing.Printing;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class CustomerController : Authentication
    {
        private readonly ICustomerService _iCustomerService;

        public CustomerController(ICustomerService iCustomerService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iCustomerService = iCustomerService;
        }

        [HttpPost("CreateCustomer")]
        public Result CreateCustomer([FromBody] CustomerAddModel request)
        {
            string msg = _iCustomerService.InsertCustomer(request);
            if (msg.Length > 0)
                return Log.ProcessError(msg).ToResultError();

            return "Create new Customer successful".ToMessageForUser().ToResultOk();
        }


        [HttpGet("ListCustomer")]
        public Result ListCustomer(string? TextSearch, string? HeadChef, bool? IsActive, int CurrentPage, int PageSize)
        {
            string msg = _iCustomerService.ListCustomer(TextSearch, HeadChef, IsActive, PageSize, CurrentPage, out object customer);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return customer.ToResultOk();
        }

        // Manager xem chi tiet doanh nghiep doi tac
        [HttpGet("ViewCustomer")]
        public Result ViewCustomer(string CustomerId)
        {
            string msg = _iCustomerService.ViewCustomer(CustomerId, out Customer customer);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return customer.ToResultOk();
        }

        // User xem chi tiet thong tin doanh nghiep cua minh
        [HttpGet("DetailCustomer")]
        public Result ViewDetaiProfile()
        {
            string msg = _iCustomerService.ViewCustomer(userToken.UserID.ToString(), out Customer customer);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return customer.ToResultOk();
        }


        [HttpPut("UpdateCustomer")]
        public Result UpdateCustomer(CustomerModelEdit customer)
        {
            string msg = _iCustomerService.UpdateCustomer(customer);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpPut("AssignHeadChef")]
        public Result AssignChef(AssignChef chef)
        {
            string msg = _iCustomerService.AssignChef(chef);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "update success".ToResultOk();
        }

        [HttpPut("UpdateStatus")]
        public Result UpdateStatus([FromBody] CancelCusVM input)
        {
            string msg = _iCustomerService.UpdateStatus(userToken, input);

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return "Oke".ToResultOk();
        }
    }
}
