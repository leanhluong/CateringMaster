using CateringMaster_Web.Cached;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

public class AuthenPermissionAttribute : Attribute, IAsyncActionFilter
{
    private UserToken userToken = null;
    public AuthenPermissionAttribute()
    {
    }
    public Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        // Kiểm tra authen
        if (context.Controller.GetType().IsSubclassOf(typeof(Authentication)))
        {
            var result = ((Authentication)context.Controller).ResultCheckToken;
            if (!result.isOk)
            {
                context.Result = Ultils.GetCacheResponse(result);
                return Task.CompletedTask;
            }
            // Check quyền
            userToken = ((Authentication)context.Controller).userToken;
            string msg = CheckPermission(context);
            if (msg.Length > 0)
            {
                string perrmissionDenied = "Bạn không có quyền thực hiện chức năng này.";
                context.Result = new ContentResult
                {
                    Content = perrmissionDenied,
                    StatusCode = 403
                };
                return Task.CompletedTask;
            }
        }
        next();
        return Task.CompletedTask;
    }

    public string CheckPermission(ActionExecutingContext context)
    {
        string msg = "";

        string pathApi = context.HttpContext.Request.Path;

        //Nếu api không nằm trong danh sách cần phân quyền thì bỏ qua
        msg = DataCached.GetListFunction(out List<Function> listFuntion);
        if (msg.Length > 0) return msg;
        if (listFuntion != null && !listFuntion.Any(r => r.ApiUrl.StartsWith(pathApi))) return "";

        //Nếu api nằm trong danh sách phân quyền của user thì hợp lệ
        msg = DataCached.GetUserFuntion(userToken.UserID, out List<Function> lstUserFuntion);
        if (msg.Length > 0) return msg;
        if (lstUserFuntion == null || lstUserFuntion.Count == 0) return "ERROR";
        var userFuntion = lstUserFuntion.FirstOrDefault(r => r.ApiUrl == pathApi);
        if (userFuntion == null || !listFuntion.Any(r => userFuntion.FunctionID == r.FunctionID)) return "ERROR";

        return "";
    }
}
