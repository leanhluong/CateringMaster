using CateringMaster_Web.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class MessageController : Authentication
    {
        private readonly IMessageService _messageService;
        public MessageController (IMessageService messageService, IHttpContextAccessor httpContextAccessor) :base(httpContextAccessor)
        {
            _messageService = messageService;
        }


    }
}
