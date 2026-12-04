using CommonLBR.BaseCommon;
using System;
using System.Data;
using System.Net;

public static class CacheUserToken
{
    const int HOUR_TIMEOUT_TOKEN = 24;
    const int HOUR_TIMEOUT_TOKEN_REMEMBER = 24 * 7;

    public static string CreateToken(Users accountUser, bool IsRememberPassword, HttpContext _httpContext, out UserToken UserToken)
    {
        string msg;
        var user = DateTime.Now;
        UserToken = new UserToken
        {
            ID = Guid.NewGuid(),
            UserID = accountUser.UserID,
            CustomerID = accountUser.CustomerID,
            IsRememberPassword = IsRememberPassword,
            Token = Convert.ToBase64String(Guid.NewGuid().ToByteArray()),
            ExpiredDate = DateTime.Now.AddHours(IsRememberPassword ? HOUR_TIMEOUT_TOKEN_REMEMBER : HOUR_TIMEOUT_TOKEN),
            CreateDate = DateTime.Now,
            Avatar = accountUser.Avatar,
            FullName = accountUser.FullName,
            PhoneNumber = accountUser.PhoneNumber,
            Email = accountUser.Email,
            Address = accountUser.Address,
            RoleType = accountUser.RoleType,
            IsFirstLogin = accountUser.IsFirstLogin,
        };

        msg = DBM.ExecStore("usp_User_Token_Insert", new
        {
            UserToken.ID,
            UserToken.UserID,
            IsRememberPassword,
            UserToken.Token,
            UserToken.ExpiredDate,
            UserToken.CreateDate
        });
        if (msg.Length > 0) return msg;

        UserToken.TimeUpdateExpiredDateToDB = UserToken.ExpiredDate;
        //RCache.SetData($"{RConstant.USER_TOKEN}:{UserToken.Token}", UserToken);
        return msg;
    }
    public static Result GetResultUserToken(out UserToken UserToken, HttpContext _httpContext)
    {
        string msg = GetUserToken(out UserToken, out int StatusCode, _httpContext);
        if (msg.Length > 0)
        {
            if (StatusCode == (int)HttpStatusCode.Unauthorized)
                return Result.GetResult(StatusCode, msg);
            return Log.ProcessError(msg).ToResultError();
        }
        return Result.ResultOk;
    }
    public static Result AppGetResultUserToken(out UserToken UserToken, HttpContext _httpContext)
    {
        string msg = GetUserToken(out UserToken, out int StatusCode, _httpContext);
        if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
        return Result.ResultOk;
    }
    private static string GetUserToken(out UserToken UserToken, out int StatusCode, HttpContext _httpContext)
    {
        StatusCode = (int)HttpStatusCode.OK;
        UserToken = null;

        string msg = GetTokenFromRequest(_httpContext, out string token);
        if (msg.Length > 0) return msg;
        if (string.IsNullOrEmpty(token)) return "Không có thông tin token".ToMessageForUser();

        token = token.Replace("Bearer ", "");

        msg = GetUserToken(token, out UserToken, out StatusCode);
        if (msg.Length > 0) return msg;

        // Lấy ra ip
        UserToken.IpAddress = Ultils.GetClientIpAddress(_httpContext);

        return "";
    }

    private static string GetTokenFromRequest(HttpContext _httpContext, out string token)
    {
        token = "";
        HttpRequest request = _httpContext.Request;
        if (request == null) return "request == null";

        if (!string.IsNullOrEmpty(request.Headers["Authorization"]))
            token = request.Headers["Authorization"];
        return "";
    }
    private static string GetUserToken(string Token, out UserToken UserToken, out int StatusCode)
    {
        StatusCode = (int)HttpStatusCode.OK;

        string msg = GetUserToken(Token, out UserToken);
        if (msg.Length > 0 || UserToken == null)
        {
            StatusCode = (int)HttpStatusCode.Unauthorized;
            return $"Token không tồn tại: {Token}".ToMessageForUser();
        }

        if (UserToken.ExpiredDate < DateTime.Now)
        {
            StatusCode = (int)HttpStatusCode.Unauthorized;
            return "Phiên đăng nhập đã hết hạn".ToMessageForUser();
        }

        return "";
    }
    public static string Logout(HttpContext _httpContext, out string UserId)
    {
        UserId = "";
        // Lấy token user đang đăng nhập
        string msg = GetTokenFromRequest(_httpContext, out string token);
        if (msg.Length > 0) return msg;

        msg = GetUserToken(token, out UserToken userToken, out int _);
        if (msg.Length > 0) return msg;
        if (userToken == null) return "";
        UserId = userToken.UserID.ToString();

        // Xóa user token trong db
        msg = DBM.ExecStore("usp_User_Token_DeleteByToken", new { Token = token });
        if (msg.Length > 0) return msg;

        return msg;
    }

    /// <summary>
    /// Get token from DB
    /// </summary>
    /// <typeparam name="T"></typeparam>
    /// <param name="Token"></param>
    /// <param name="data"></param>
    /// <returns></returns>
    public static string GetUserToken<T>(string Token, out T data)
    {
        data = default(T);
        string msg = DBM.ExecStore("usp_User_Token_SelectbyToken", new { Token }, out DataTable userToken);
        if (msg.Length > 0) return msg;
        if (userToken == null || userToken.Rows.Count == 0) return ""; // $"Token không tồn tại: {Token}".ToMessageForUser();

        msg = Converter.DataTableToList(userToken, out List<T> lst);
        if (msg.Length > 0) return msg;

        data = lst.FirstOrDefault();
        return "";
    }
}
