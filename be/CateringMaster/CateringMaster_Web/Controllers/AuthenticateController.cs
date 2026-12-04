using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.Controllers
{
    [ApiController]
    [Route("api/Authservice")]
    public class AuthenticateController : Authentication
    {
        private readonly IAuthenticate _iAuthenticate;

        public AuthenticateController(IAuthenticate iAuthenticate, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            _iAuthenticate = iAuthenticate;
        }


        [HttpPost("Login")]
        public Result Login(UserLogin userLogin)
        {
            if (!userLogin.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

            string msg = _iAuthenticate.DoLogin(userLogin, out object obj);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return obj.ToResultOk();
        }

        [HttpGet("Logout")]
        public Result Logout()
        {
            string msg = _iAuthenticate.DoLogout();

            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return Result.GetResultOk();
        }

        /// <summary>
        /// Kiểm tra mã Code
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("VerifyCode")]
        public Result VerifyCode([FromBody] ForgotPasswordRequest request)
        {
            if (!request.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

            string msg = _iAuthenticate.VerifyCode(request, out string message);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return message.ToResultOk();
        }
        /// <summary>
        /// Đổi lại mk sau khi có verify code
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        [HttpPost("ForgotPassword")]
        public Result ForgotPassword([FromBody] ForgotPassword input)
        {
            if (!input.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

            string msg = _iAuthenticate.ForgotPassword(input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return Result.GetResultOk();
        }
        /// <summary>
        /// send email
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("SendVerifyCode")]
        public Result SendVerifyCode([FromBody] CheckEmail request)
        {
            if (!request.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

            string msg = _iAuthenticate.SendVerifyCode(request, out TimeOutMessage nocation);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return nocation.ToResultOk();
        }

        [HttpPost("ChangePassword")]
        public Result ChangePassword([FromBody] ChangePassword request)
        {
            if (!request.IsValid(out List<ValidationResult> messageCheck)) return messageCheck.First().ErrorMessage.ToResultError();

            string msg = _iAuthenticate.ChangePassword(userToken, request);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetTokenInfo")]
        public Result GetTokenInfo([FromQuery] Guid ID)
        {
            string msg = _iAuthenticate.GetTokenInfo(ID, out UserToken result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }
    }
}
