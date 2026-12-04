using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PostController : Authentication
    {
        private readonly IPostService iPostService;
        public PostController(IPostService postService, IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor)
        {
            iPostService = postService;
        }

        [AuthenPermission]
        [HttpGet("GetListPostForManage")]
        public Result GetListPostForManage(string? TextSearch, bool? IsPublic, int PageSize, int CurrentPage)
        {
            string msg = iPostService.GetListPostForManage(TextSearch, IsPublic, PageSize, CurrentPage, out object results);

            if (msg.Length > 0)
                return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }

        [AuthenPermission]
        [HttpPost("CreatePost")]
        public Result CreatePost(PostInsertVM input)
        {
            string msg = iPostService.CreatePost(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [AuthenPermission]
        [HttpPut("UpdatePost")]
        public Result UpdatePost(PostUpdateVM input)
        {
            string msg = iPostService.UpdatePost(userToken, input);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetPostDetail")]
        public Result GetPostDetail(string PostID)
        {
            string msg = iPostService.GetPostDetail(PostID, out Post result);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return result.ToResultOk();
        }

        [AuthenPermission]
        [HttpPut("ChangeStatusPost")]
        public Result ChangeStatusPost(string PostID, bool IsPublic)
        {
            string msg = iPostService.ChangeStatusPost(PostID, IsPublic);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return "OK".ToResultOk();
        }

        [HttpGet("GetListPostPublic")]
        public Result GetListPostPublic(string? TextSearch, int PageSize, int CurrentPage)
        {
            string msg = iPostService.GetListPostPublic(TextSearch, PageSize, CurrentPage, out object results);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();

            return results.ToResultOk();
        }
    }
}
