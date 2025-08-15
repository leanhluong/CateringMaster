using Microsoft.AspNetCore.SignalR;

namespace CateringMaster_Web.Hubs
{
    public class ServerHub : Hub
    {
        public override async Task OnConnectedAsync()
        {
        }
        public async Task SendMessage(string SendMessage)
        {
            await Clients.All.SendAsync("HaveNewNotification", "Conect oke");
        }
    }
}
