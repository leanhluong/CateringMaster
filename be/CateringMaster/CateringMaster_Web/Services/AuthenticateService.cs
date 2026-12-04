using CateringMaster_Web.Constant;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using System.Dynamic;
using System.Reflection;

public interface IAuthenticate
{
    public string DoLogin(UserLogin userLogin, out dynamic obj);
    public string DoLogout();
    public string DoRegister(UserRegister userRegister);
    public string VerifyCode(ForgotPasswordRequest userRegister, out string message);
    public string ForgotPassword(ForgotPassword input);
    string ChangePassword(UserToken userToken, ChangePassword request);
    public string SendVerifyCode(CheckEmail request, out TimeOutMessage nocation);
    public string GetTokenInfo(Guid ID, out UserToken result);
}

public class AuthenticateService : IAuthenticate
{
    static string TEMPLATE_CREATE_ACCOUNT = Path.Combine(Path.GetDirectoryName(Assembly.GetEntryAssembly().Location), "Resources", "TemplateEmail", "SendAccount.html");

    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IEmailService _iEmailService;

    public AuthenticateService(IHttpContextAccessor httpContextAccessor, IEmailService iEmailService)
    {
        _httpContextAccessor = httpContextAccessor;
        _iEmailService = iEmailService;
    }

    public string DoLogin(UserLogin userLogin, out dynamic obj)
    {
        obj = new ExpandoObject();

        string msg = DBM.GetOne("usp_User_GetOneByUserName", new { userLogin.Email }, out Users user);
        if (msg.Length > 0) return $"DoLogin error: {msg}";
        if (user == null) return $"Tên đăng nhập hoặc mật khẩu không đúng".ToMessageForUser();
        if (!user.IsActive && !user.IsFirstLogin) return "Tài khoản đã bị khóa".ToMessageForUser();
        //if (user == null) return $"Incorrect username or password".ToMessageForUser();
        //if (!user.IsActive && !user.IsFirstLogin) return "Account has been locked".ToMessageForUser();

        msg = Converter.StringToMD5(userLogin.Password, out string mkMd5);
        if (msg.Length > 0) return msg;

        if (!user.Password.ToUpper().Equals(mkMd5)) return "Mật khẩu không đúng".ToMessageForUser();
        //if (!user.Password.ToUpper().Equals(mkMd5)) return "Incorrect password".ToMessageForUser();

        msg = CacheUserToken.CreateToken(user, userLogin.IsRememberPassword, _httpContextAccessor.HttpContext, out UserToken UserToken);
        if (msg.Length > 0) return msg;
        if (UserToken == null) return $"Có lỗi xảy ra khi tạo token: {userLogin.Email}";
        //if (UserToken == null) return $"An error occurred while generating the token:{userLogin.Email}";

        if (user.IsFirstLogin)
        {
            msg = DBM.BulkMerge(new[] { new { UserID = user.UserID.ToString(), IsFirstLogin = false, IsActive = true } }.ToDataTable(), "user");
            if (msg.Length > 0) return msg;
        }

        obj = UserToken;
        return "";
    }

    public string DoLogout()
    {
        string msg = CacheUserToken.Logout(_httpContextAccessor.HttpContext, out _);
        return msg.Length > 0 ? "Lỗi xảy ra khi đăng xuất" : "";
        //return msg.Length > 0 ? "Error occurred while logging out" : "";
    }

    public string DoRegister(UserRegister userRegister)
    {
        string msg = DBM.GetOne("usp_User_CheckExistUser", new { userRegister.Email }, out object checkExist);
        if (msg.Length > 0) return msg;

        if (Convert.ToInt32(checkExist) > 0) return "Email đã tồn tại!".ToMessageForUser();
        //if (Convert.ToInt32(checkExist) > 0) return "Email already exists!".ToMessageForUser();

        msg = Converter.StringToMD5(userRegister.Password, out string password);
        if (msg.Length > 0) return msg;

        msg = DBM.ZBulkCopy(new DBM(), new[] {
            new {
                UserID = Guid.NewGuid().ToString(),
                Password = password,
                userRegister.Email,
                userRegister.FullName,
                userRegister.PhoneNumber,
                userRegister.Address,
                userRegister.Birthday,
                userRegister.RoleID,
                CreateDate = DateTime.Now,
                IsActive = false,
                IsFirstLogin = true
            } }.ToDataTable(), "user");
        if (msg.Length > 0) return msg;

        var sendMail = new EmailSendInputModel
        {
            To = userRegister.Email,
            Subject = "Thông tin tài khoản đăng nhập vào hệ thống An Anh Catering",
            Body = Common.RenderAsync(TEMPLATE_CREATE_ACCOUNT, new { userRegister.Email, userRegister.Password }),
        };
        // Send Account to Email
        msg = _iEmailService.SendEmail(sendMail);
        if (msg.Length > 0) return msg;

        return "";
    }

    public string VerifyCode(ForgotPasswordRequest request, out string message)
    {
        message = null;
        string msg = DBM.GetOne("usp_user_CheckCodeVerify", new { Email = request.Email }, out object codeVerify);
        if (msg.Length > 0) return msg;

        if (Convert.ToInt32(codeVerify) == request.CodeVerify)
        {
            message = "Xác minh thành công!";
            //message = "Verification successful!";
        }
        else
        {
            message = "Mã không hợp lệ hoặc đã hết hạn. Vui lòng nhập lại hoặc nhấn gửi lại!";
            //message = "Code is invalid or expired. Please re-enter or press resend!";
        }

        return "";
    }
    public string ForgotPassword(ForgotPassword input)
    {
        string msg = DBM.GetOne("usp_user_GetExpiredDateByEmail", new { Email = input.Email, input.CodeVerify }, out UserIDExpiredDate userIDExpiredDate);
        if (msg.Length > 0) return msg;

        if (userIDExpiredDate == null)
        {
            return "Mã Code sai vui lòng nhập lại!".ToMessageForUser();
            //return "Incorrect Code please re-enter!".ToMessageForUser();
        }

        msg = Converter.StringToMD5(input.Password, out string PasswordEndCode);
        if (msg.Length > 0) return msg;

        DateTime date1 = DateTime.Now.AddMinutes(-10);
        DateTime date2 = userIDExpiredDate.ExpiredDate;
        int result = DateTime.Compare(date1, date2);

        if (result <= 0)
        {
            msg = DBM.BulkMerge(new DBM(), new[] { new { UserID = userIDExpiredDate.UserID.ToString(), Password = PasswordEndCode } }.ToDataTable(), "user");
            if (msg.Length > 0) return msg;
        }
        else
        {
            return "Không thể đổi mật khẩu do thời gian code đã quá hạn!".ToMessageForUser();
        }
        return "";
    }
    public string SendVerifyCode(CheckEmail request, out TimeOutMessage nocation)
    {
        nocation = new();

        object a = 1;
        string msg = DBM.GetOne("usp_user_CheckEmail", new { request.Email }, out object checkExist);
        if (msg.Length > 0) return msg;

        if (Convert.ToInt32(checkExist) == 0)
        {
            return nocation.Message = "Email không tồn tại!".ToMessageForUser();
        }
        else
        {
            nocation.TimeOut = ExpiredTime.ExpiredTimeCode;
            nocation.Message = "Gửi thành công. Vui lòng check Email!";
        }

        DateTime expiredDate = DateTime.Now.AddMinutes(2);
        msg = DBM.ExecStore("usp_user_GetUserIDByEmail", new { request.Email }, out string userID);
        if (msg.Length > 0) return msg;

        Random random = new Random();
        string verifyCode = random.Next(1000000).ToString("000000");
        msg = DBM.ZBulkMerge(new DBM(), new[] { new { UserID = userID, CodeVerify = verifyCode, ExpiredDate = expiredDate } }.ToDataTable(), "user");
        if (msg.Length > 0) return msg;

        EmailSendInputModel input = new();
        input.To = request.Email;
        input.Subject = "Mã xác minh";
        input.Body = verifyCode;

        _iEmailService.SendEmail(input);

        return msg;
    }
    public string ChangePassword(UserToken userToken, ChangePassword request)
    {
        string msg = DBM.GetOne("usp_User_GetOneByUserName", new { userToken.Email }, out Users user);
        if (msg.Length > 0) return $"DoLogin error: {msg}";

        msg = Converter.StringToMD5(request.OldPassword, out string mkMd5);
        if (msg.Length > 0) return msg;

        if (!user.Password.ToUpper().Equals(mkMd5)) return "Mật khẩu cũ không đúng".ToMessageForUser();

        msg = Converter.StringToMD5(request.Password, out string PasswordEndCode);
        if (msg.Length > 0) return msg;

        msg = DBM.BulkMerge(new DBM(), new[] { new { UserID = userToken.UserID.ToString(), Password = PasswordEndCode } }.ToDataTable(), "user");
        if (msg.Length > 0) return msg;

        return "";
    }

    public string GetTokenInfo(Guid ID, out UserToken result)
    {
        return DBM.GetOne("sp_UserToken_GetByID", new { ID }, out result);
    }
}
