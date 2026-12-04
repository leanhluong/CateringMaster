using System;
using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels.GuestContactVM
{
    public class CreateGuestJobVM
    {
        public string? Title { get; set; }
        [Required]
        public string FullName { get; set; }
        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
        public string PhoneNumber { get; set; }
        [Required(ErrorMessage = "Ngày sinh không được để trống")]
        [DataType(DataType.Date, ErrorMessage = "Ngày sinh không hợp lệ")]
        public DateTime Birthday { get; set; }
        public string? Address { get; set; }
        [RegularExpression(@"^[\w-\.]+@([\w-]+\.)+[\w-]{2,7}$", ErrorMessage = "Nhập sai kiểu email")]
        public string Email { get; set; }
        public string? Content { get; set; }
        public string File { get; set; }
        public bool IsAccept { get; set; }



    }
}
