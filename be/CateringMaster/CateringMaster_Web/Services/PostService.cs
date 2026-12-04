using AutoMapper;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CommonLBR.BaseCommon;
using System.Drawing.Printing;
using System.Dynamic;
using System.Runtime;

namespace CateringMaster_Web.Services
{
    public interface IPostService
    {
        string ChangeStatusPost(string postID, bool isPublic);
        string CreatePost(UserToken userToken, PostInsertVM input);
        public string GetListPostForManage(string textSearch, bool? isPublic, int pageSize, int currentPage, out dynamic results);
        string GetListPostPublic(string? textSearch, int pageSize, int currentPage, out dynamic results);
        string GetPostDetail(string postID, out Post result);
        string UpdatePost(UserToken userToken, PostUpdateVM input);
    }
    public class PostService : IPostService
    {

        private readonly IMapper _mapper;
        private readonly ITranslationService _iTranslationService;
        public PostService(IMapper mapper, ITranslationService iTranslationService)
        {
            _mapper = mapper;
            _iTranslationService = iTranslationService;
        }

        public string ChangeStatusPost(string postID, bool isPublic)
        {
            try
            {
                string msg = GetPostDetail(postID, out Post post);
                if (msg.Length > 0) return msg;

                if (post == null) return "Bài viết không tồn tại.".ToMessageForUser();
                //if (post == null) return "The article does not exist.".ToMessageForUser();
                if (post.IsPublic == isPublic) return "";

                msg = DBM.BulkMerge(new[] { new { PostID = postID, IsPublic = isPublic } }.ToDataTable(), "Post");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string CreatePost(UserToken userToken, PostInsertVM input)
        {
            try
            {
                string msg = DBM.GetOne("usp_Post_CheckExistTitle", new { input.Title }, out Post post);
                if (msg.Length > 0) return msg;

                if (post != null) return "Tiêu đề đã tồn tài, Vui lòng nhập tiêu đề mới.".ToMessageForUser();
                //if (post != null) return "Title already exists, Please enter a new title.".ToMessageForUser();

                post = _mapper.Map<PostInsertVM, Post>(input);
                if (input.PublishDate > DateTime.Now) post.IsPublic = false;

                post.CreatedBy = userToken.UserID.ToString();

                msg = DBM.BulkCopy(new[] { post }.ToDataTable(), "Post");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }


        public string GetListPostForManage(string textSearch, bool? isPublic, int pageSize, int currentPage, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                // Get data from the database
                string msg = DBM.GetList("usp_Post_GetListForManage", new { textSearch, IsPublic = isPublic }, out List<PostListManageVM> posts);
                if (msg.Length > 0) return msg;

                // Translate titles from Vietnamese to English
                //foreach (var post in posts)
                //{
                //    post.Title = _iTranslationService.TranslateText(post.Title); // Use translation service
                //}

                results.Total = posts?.Count;
                results.PostList = Common.Paging(posts, pageSize, currentPage);
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetListPostPublic(string? textSearch, int pageSize, int currentPage, out dynamic results)
        {
            results = new ExpandoObject();
            try
            {
                string msg = DBM.GetList("usp_Post_GetListPostPublic", new { textSearch }, out List<PostListPublic> posts);
                if (msg.Length > 0) return msg;
                // Translate from Vietnamese to English
                //foreach (var post in posts)
                //{
                //    post.Title = _iTranslationService.TranslateText(post.Title); // Use translation service
                //    post.Summary = _iTranslationService.TranslateText(post.Summary); // Use translation service
                //}
                results.Total = posts?.Count;
                results.PostList = Common.Paging(posts, pageSize, currentPage);

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string GetPostDetail(string postID, out Post result)
        {
            result = new Post();
            try
            {
                string msg = DBM.GetOne("usp_Post_GetDetail", new { postID }, out result);
                if (msg.Length > 0) return msg;
                //if (result != null && !string.IsNullOrEmpty(result.Title))
                //{
                //    result.Title = _iTranslationService.TranslateText(result.Title);
                //    result.Summary = _iTranslationService.TranslateText(result.Summary);
                //    result.Content = _iTranslationService.TranslateText(result.Content);
                //}

            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }


        public string UpdatePost(UserToken userToken, PostUpdateVM input)
        {
            try
            {
                string msg = DBM.BulkMerge(new[] { input }.ToDataTable(), "Post");
                if (msg.Length > 0) return msg;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }
    }
}
