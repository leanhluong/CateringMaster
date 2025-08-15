
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Mvc;


public class Authentication : ControllerBase
{
    public Result ResultCheckToken = null;
    public UserToken userToken = new UserToken();
    public bool checkIsOwner = false;

    public Authentication(IHttpContextAccessor httpContextAccessor)
    {
        ResultCheckToken = CacheUserToken.GetResultUserToken(out userToken, httpContextAccessor.HttpContext);
    }
}