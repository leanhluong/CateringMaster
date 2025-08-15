using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels.GuestContactVM
{
    public class ListGuestContactVM
    {
        public string GuestContactID { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public string? Note { get; set; }
        public int Status { get; set; }
    }
}
