using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AuthenPermission]
    public class RoomChatController : Authentication
    {
        private readonly IRoomChatService _roomChatService;
        public RoomChatController(IRoomChatService roomChatService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _roomChatService = roomChatService;
        }

        [HttpGet("GetListRoomChat")]
        public Result GetListRoomChat()
        {
            string msg = _roomChatService.GetListRoomChat(userToken, out List<RoomVM> results);
            if (msg.Length > 0) Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [HttpGet("GetRoomChat")]
        public Result GetRoomChat(string userId)
        {
            string msg = _roomChatService.GetRoomChat(userToken, userId, out RoomDetailVM result);
            if (msg.Length > 0) Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }
    }
}
