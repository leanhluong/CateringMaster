using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels
{
    public class CustomerAddModel
    {
        public string? CompanyName { get; set; }
        [Required(ErrorMessage = "Email không được để trống")]
        [RegularExpression(@"^[\w-\.]+@([\w-]+\.)+[\w-]{2,7}$", ErrorMessage = "Nhập sai kiểu email")]
        public string? Email { get; set; }
        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        [RegularExpression(@"^[0-9]{10,15}$", ErrorMessage = "Nhập sai mã số thuế")]
        public string? Taxcode { get; set; }
        public string? Img { get; set; }
    }
    public class CustomerModel
    {
        public Guid CustomerID { get; set; }
        public string? CompanyName { get; set; }
        [Required(ErrorMessage = "Email không được để trống")]
        [RegularExpression(@"^[\w-\.]+@([\w-]+\.)+[\w-]{2,7}$", ErrorMessage = "Nhập sai kiểu email")]
        public string? Email { get; set; }
        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public string? Taxcode { get; set; }
        public string? Img { get; set; }

    }

    public class CustomerModelEdit
    {
        public string CustomerID { get; set; }
        public string? CompanyName { get; set; }
        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
        public string? PhoneNumber { get; set; }
        public string Address { get; set; }
        public string? Taxcode { get; set; }
        public string? Img { get; set; }
    }

    public class AssignChef
    {
        public string CustomerID { get; set; }
        public string HeadChefID { get; set; }
    }

}
