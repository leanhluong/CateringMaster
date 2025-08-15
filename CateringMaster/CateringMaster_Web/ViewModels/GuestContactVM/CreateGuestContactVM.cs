using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels.GuestContactVM
{
    public class CreateGuestContactVM
    {
        public Guid GuestContactID { get; set; }
        [Required]
        public string FullName { get; set; }
        [Required(ErrorMessage = "Email không được để trống")]
        [RegularExpression(@"^[\w-\.]+@([\w-]+\.)+[\w-]{2,7}$", ErrorMessage = "Nhập sai kiểu email")]
        public string Email { get; set; }
        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
        public string PhoneNumber { get; set; }
        public string? Address { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }

    }
}
