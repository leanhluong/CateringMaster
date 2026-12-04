
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;

namespace CateringMaster_Web.Services
{
    public interface IRoomChatService
    {
        string GetListRoomChat(UserToken userToken, out List<RoomVM> results);
        string GetRoomChat(UserToken userToken, string userId, out RoomDetailVM result);
    }
    public class RoomChatService : IRoomChatService
    {
        public string GetListRoomChat(UserToken userToken, out List<RoomVM> results)
        {
            results = new List<RoomVM>();
            try
            {
                string msg = DBM.GetList("usp_RoomChat_GetListByUser", new { UserID = userToken.UserID.ToString() } , out results);
                if (msg.Length > 0) return msg;

            }catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetRoomChat(UserToken userToken, string userId, out RoomDetailVM result)
        {
            result = new RoomDetailVM();
            try
            {
                string msg = DBM.GetOne("usp_RoomChat_GetRoomChat", new { UserID = userToken.UserID.ToString(), OtherUserId = userId }, out result);
                if (msg.Length > 0) return msg;

                msg = DBM.GetList("usp_Message_GetListByRoomID", new {result.RoomID, Size = 30}, out List<MessageVM> mess);
                if (msg.Length > 0) return msg;

                result.Messages = mess.OrderBy(a => a.Timestamp).ToList();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }
    }
}
