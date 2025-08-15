using CommonLBR.BaseCommon;
using Newtonsoft.Json;
using System;
using System.ComponentModel.DataAnnotations;

public class UserLogin
{
    [Required(ErrorMessage = "Email không được để trống")]
    [RegularExpression(@"^[\w-\.]+@([\w-]+\.)+[\w-]{2,7}$", ErrorMessage = "Nhập sai kiểu email")]
    public string Email { get; set; }
    [Required(ErrorMessage = "Mật khẩu không được để trống")]
    public string Password { get; set; }

    public bool IsRememberPassword { get; set; }
}

public class UserRegister
{
    [Required(ErrorMessage = "Họ và tên không được để trống")]
    public string FullName { get; set; }

    [Required(ErrorMessage = "Email không được để trống")]
    [RegularExpression(@"^[\w-\.]+@([\w-]+\.)+[\w-]{2,7}$", ErrorMessage = "Nhập sai kiểu email")]
    public string Email { get; set; }

    [Required(ErrorMessage = "Số điện thoại không được để trống")]
    [RegularExpression(@"^[0-9]{8,15}$", ErrorMessage = "Nhập sai số điện thoại")]
    public string PhoneNumber { get; set; }
    public DateTime? Birthday{ get; set; }

    [Required(ErrorMessage = "Địa chỉ không được để trống")]
    public string Address { get; set; }

    public string Password { get => Common.GeneratePassword(); }

    [Required(ErrorMessage = "Role không được để trống")]
    public int RoleID { get; set; }
}

public class ForgotPasswordRequest
{
    public string Email { get; set; }
    public int CodeVerify { get; set; }

}
public class CheckEmail
{
    [RegularExpression(@"^([\w\.\-]+)@([\w\-]+)((\.(\w){2,3})+)$",
    ErrorMessage = "Email không hợp lệ")]
    public string Email { get; set; }

}
public class TimeOutMessage
{
    public string Message { get; set; }
    public int TimeOut { get; set; }
}
public class ForgotPassword
{
    public int CodeVerify { get; set; }
    [RegularExpression(@"^([\w\.\-]+)@([\w\-]+)((\.(\w){2,3})+)$",
    ErrorMessage = "Email không hợp lệ")]
    public string Email { get; set; }
    [Required(ErrorMessage = "Bạn chưa nhập mật khẩu")]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
    ErrorMessage = "Mật khẩu phải tối thiểu tám ký tự, ít nhất một chữ cái viết hoa, một chữ cái viết thường, một số và một ký tự đặc biệt:")]
    public string Password { get; set; }

    [Required(ErrorMessage = "Bạn chưa nhập lại mật khẩu")]
    [Compare("Password", ErrorMessage = "Mật khẩu không trùng khớp")]
    public string RePassword { get; set; }
}
public class ChangePassword
{
    [Required(ErrorMessage = "Bạn chưa nhập mật khẩu cũ")]
    public string OldPassword { get; set; }
    [Required(ErrorMessage = "Bạn chưa nhập mật khẩu")]
    [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
   ErrorMessage = "Mật khẩu phải tối thiểu tám ký tự, ít nhất một chữ cái viết hoa, một chữ cái viết thường, một số và một ký tự đặc biệt:")]
    public string Password { get; set; }

    [Required(ErrorMessage = "Bạn chưa nhập lại mật khẩu")]
    [Compare("Password", ErrorMessage = "Mật khẩu không trùng khớp")]
    public string RePassword { get; set; }
}
public class UserIDExpiredDate
{
    public Guid UserID { get; set; }
    public DateTime ExpiredDate { get; set; }
}
public class ImgDefault
{
    public string FileUrl { get; set; }
    public string AccountName { get; set; }
}