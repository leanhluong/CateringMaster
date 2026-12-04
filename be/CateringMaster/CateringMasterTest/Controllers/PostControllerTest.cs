using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Moq;
using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class PostControllerTest
    {
        private Mock<IPostService> _mockPostService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private PostController _controller;

        [SetUp]
        public void Setup()
        {
            // Mock HttpContextAccessor
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();
            var mockHttpContext = new Mock<HttpContext>();
            var mockRequest = new Mock<HttpRequest>();

            // Mock Headers (giả lập Bearer Token)
            var headers = new HeaderDictionary
    {
        { "Authorization", "Bearer test-token" }
    };

            mockRequest.Setup(r => r.Headers).Returns(headers);
            mockHttpContext.Setup(c => c.Request).Returns(mockRequest.Object);
            _mockHttpContextAccessor.Setup(h => h.HttpContext).Returns(mockHttpContext.Object);

            // Mock IPostService
            _mockPostService = new Mock<IPostService>();

            // Initialize controller with mocked services
            _controller = new PostController(_mockPostService.Object, _mockHttpContextAccessor.Object);
        }


        [Test]
        public void GetListPostForManage_ValidInput_ReturnsOkResult()
        {
            // Arrange
            string textSearch = "example";
            bool? isPublic = true;
            int pageSize = 5;
            int currentPage = 1;

            var expectedPosts = new List<PostListManageVM>
                {
                    new PostListManageVM
                    {
                        PostID = "1",
                        Title = "Post 1",
                        CoverImageUrl = "url1",
                        IsPublic = true,
                        PublishDate = DateTime.Now,
                        CreatedBy = "User1",
                        CreatedDate = DateTime.Now
                    },
                    new PostListManageVM
                    {
                        PostID = "2",
                        Title = "Post 2",
                        CoverImageUrl = "url2",
                        IsPublic = true,
                        PublishDate = DateTime.Now,
                        CreatedBy = "User2",
                        CreatedDate = DateTime.Now
                    },
                };

            dynamic expectedResults = new ExpandoObject();
            expectedResults.Total = expectedPosts.Count;
            expectedResults.PostList = expectedPosts.Take(pageSize).ToList(); // Phân trang kết quả

            // Mock phương thức GetListPostForManage
            _mockPostService
                .Setup(x => x.GetListPostForManage(It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                .Callback((string search, bool? pub, int size, int page, out dynamic results) =>
                {
                    results = expectedResults;
                })
                .Returns(""); // Không có lỗi

            // Act
            var result = _controller.GetListPostForManage(textSearch, isPublic, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Xác nhận trạng thái OK
            Assert.IsNotNull(result.Object); // Đảm bảo kết quả trả về không null
            Assert.AreEqual(expectedResults.Total, result.Object.Total); // Kiểm tra tổng số kết quả
            Assert.AreEqual(expectedPosts[0].PostID, result.Object.PostList[0].PostID); // Kiểm tra PostID của bài viết đầu tiên
        }

        [Test]
        public void GetListPostForManage_InvalidInput_ReturnsErrorResult()
        {
            // Arrange
            string textSearch = "invalid search";  // Giả lập input không hợp lệ
            bool? isPublic = null;  // Giả lập input không xác định trạng thái bài viết
            int pageSize = 5;
            int currentPage = 1;
            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Giả lập thông báo lỗi

            // Mock phương thức GetListPostForManage để trả về lỗi
            _mockPostService
                .Setup(x => x.GetListPostForManage(textSearch, isPublic, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                .Callback((string search, bool? pub, int size, int page, out dynamic results) =>
                {
                    results = null; // Không có dữ liệu trả về
                })
                .Returns(expectedErrorMessage); // Giả lập lỗi trả về

            // Act
            var result = _controller.GetListPostForManage(textSearch, isPublic, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Xác nhận trạng thái là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object); // Đảm bảo thông báo lỗi đúng
        }

        [Test]
        public void CreatePost_ValidInput_ReturnsOkResult()
        {
            // Arrange
            var input = new PostInsertVM
            {
                Title = "New Post",
                PublishDate = DateTime.Now.AddDays(1), // Publish in the future
                CoverImageUrl = "imageUrl",
                Summary = "This is a summary",
                Content = "This is the content"
            };

            // Mock CreatePost service method to return an empty string (no errors)
            _mockPostService
                .Setup(x => x.CreatePost(It.IsAny<UserToken>(), input))
                .Returns(""); // No error returned

            // Act
            var result = _controller.CreatePost(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is OK
            Assert.AreEqual("OK", result.Object); // Ensure the success message is returned
        }

        [Test]
        public void CreatePost_TitleAlreadyExists_ReturnsErrorResult()
        {
            // Arrange
            var input = new PostInsertVM
            {
                Title = "Existing Post Title", // Title that already exists
                PublishDate = DateTime.Now.AddDays(1),
                CoverImageUrl = "imageUrl",
                Summary = "This is a summary",
                Content = "This is the content"
            };

            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Giả lập thông báo lỗi

            // Mock CreatePost service method to return an error message when the title already exists
            _mockPostService
                .Setup(x => x.CreatePost(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage); // Return error message for duplicate title

            // Act
            var result = _controller.CreatePost(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check if the result status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Ensure the error message is correct
        }

        [Test]
        public void UpdatePost_ValidInput_ReturnsOkResult()
        {
            // Arrange
            var input = new PostUpdateVM
            {
                PostID = "1", // ID của bài viết cần cập nhật
                Title = "Updated Title",
                CoverImageUrl = "updatedImageUrl",
                Summary = "Updated summary",
                Content = "Updated content",
                IsPublic = true,
                PublishDate = DateTime.Now.AddDays(1) // Publish in the future
            };

            // Mock UpdatePost service method to return an empty string (no errors)
            _mockPostService
                .Setup(x => x.UpdatePost(It.IsAny<UserToken>(), input))
                .Returns(""); // No error returned

            // Act
            var result = _controller.UpdatePost(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is OK
            Assert.AreEqual("OK", result.Object); // Ensure the success message is returned
        }

        [Test]
        public void UpdatePost_ServiceError_ReturnsErrorResult()
        {
            // Arrange
            var input = new PostUpdateVM
            {
                PostID = "1", // ID của bài viết cần cập nhật
                Title = "Updated Title",
                CoverImageUrl = "updatedImageUrl",
                Summary = "Updated summary",
                Content = "Updated content",
                IsPublic = true,
                PublishDate = DateTime.Now.AddDays(1) // Publish in the future
            };

            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Giả lập thông báo lỗi

            // Mock UpdatePost service method to return an error message
            _mockPostService
                .Setup(x => x.UpdatePost(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage); // Return error message

            // Act
            var result = _controller.UpdatePost(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check if the result status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Ensure the error message is correct
        }

        [Test]
        public void GetPostDetail_ValidPostID_ReturnsOkResult()
        {
            // Arrange
            string postID = "1"; // ID bài viết hợp lệ
            var expectedPost = new Post
            {
                PostID = "1",
                Title = "Post Title",
                CoverImageUrl = "coverUrl",
                Summary = "Summary of the post",
                Content = "Content of the post",
                IsPublic = true,
                PublishDate = DateTime.Now,
                CreatedBy = "User1",
                CreatedDate = DateTime.Now
            };

            // Mock GetPostDetail method to return the expected post
            _mockPostService
                .Setup(x => x.GetPostDetail(postID, out It.Ref<Post>.IsAny))
                .Callback((string id, out Post result) =>
                {
                    result = expectedPost; // Set expected post to the result
                })
                .Returns(""); // No error returned

            // Act
            var result = _controller.GetPostDetail(postID) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is OK
            Assert.IsNotNull(result.Object); // Ensure the result object is not null
            var returnedPost = result.Object as Post;
            Assert.AreEqual(expectedPost.PostID, returnedPost.PostID); // Ensure the PostID is correct
            Assert.AreEqual(expectedPost.Title, returnedPost.Title); // Ensure the Title is correct
        }

        [Test]
        public void GetPostDetail_InvalidPostID_ReturnsErrorResult()
        {
            // Arrange
            string postID = "999"; // ID bài viết không tồn tại
            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Giả lập thông báo lỗi

            // Mock GetPostDetail method to simulate error (Post not found)
            _mockPostService
                .Setup(x => x.GetPostDetail(postID, out It.Ref<Post>.IsAny))
                .Callback((string id, out Post result) =>
                {
                    result = null; // No post found
                })
                .Returns(expectedErrorMessage); // Return error message

            // Act
            var result = _controller.GetPostDetail(postID) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check if the result status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Ensure the error message is correct
        }

        [Test]
        public void ChangeStatusPost_ValidPostID_ChangesStatusSuccessfully()
        {
            // Arrange
            string postID = "1"; // ID bài viết hợp lệ
            bool isPublic = false; // Trạng thái cần thay đổi
            var post = new Post
            {
                PostID = postID,
                Title = "Post Title",
                IsPublic = true, // Trạng thái ban đầu
                PublishDate = DateTime.Now
            };

            // Mock GetPostDetail để trả về bài viết hợp lệ
            _mockPostService
                .Setup(x => x.GetPostDetail(postID, out It.Ref<Post>.IsAny))
                .Callback((string id, out Post result) =>
                {
                    result = post; // Trả về bài viết
                })
                .Returns(""); // Không có lỗi

            // Mock ChangeStatusPost để giả lập việc thay đổi trạng thái
            _mockPostService
                .Setup(x => x.ChangeStatusPost(postID, isPublic))
                .Returns(""); // Không có lỗi khi thay đổi trạng thái

            // Act
            var result = _controller.ChangeStatusPost(postID, isPublic) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái OK
        }

        [Test]
        public void ChangeStatusPost_ErrorChangingStatus_ReturnsError()
        {
            // Arrange
            string postID = "1"; // ID bài viết hợp lệ
            bool isPublic = false; // Trạng thái cần thay đổi
            var post = new Post
            {
                PostID = postID,
                Title = "Post Title",
                IsPublic = true, // Trạng thái ban đầu
                PublishDate = DateTime.Now
            };
            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Giả lập thông báo lỗi

            // Mock GetPostDetail để trả về bài viết hợp lệ
            _mockPostService
                .Setup(x => x.GetPostDetail(postID, out It.Ref<Post>.IsAny))
                .Callback((string id, out Post result) =>
                {
                    result = post; // Trả về bài viết hợp lệ
                })
                .Returns(""); // Không có lỗi

            // Mock ChangeStatusPost để giả lập một lỗi khi thay đổi trạng thái
            _mockPostService
                .Setup(x => x.ChangeStatusPost(postID, isPublic))
                .Returns(expectedErrorMessage); // Giả lập lỗi khi thay đổi trạng thái

            // Act
            var result = _controller.ChangeStatusPost(postID, isPublic) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi đúng
        }

        [Test]
        public void GetListPostPublic_ValidInput_ReturnsOkResult()
        {
            // Arrange
            string textSearch = "example";
            int pageSize = 5;
            int currentPage = 1;

            // Giả lập dữ liệu trả về từ iPostService
            var expectedPosts = new List<PostListPublic>
            {
                new PostListPublic
                {
                    PostID = "1", Title = "Post 1", CoverImageUrl = "url1",
                    Summary = "Summary 1", IsPublic = true, PublishDate = DateTime.Now
                },
                new PostListPublic
                {
                    PostID = "2", Title = "Post 2", CoverImageUrl = "url2",
                    Summary = "Summary 2", IsPublic = true, PublishDate = DateTime.Now
                },
            };

            dynamic expectedResults = new ExpandoObject();
            expectedResults.Total = expectedPosts.Count;
            expectedResults.PostList = expectedPosts;

            // Mock GetListPostPublic để trả về dữ liệu đã giả lập
            _mockPostService
                .Setup(x => x.GetListPostPublic(textSearch, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                .Callback((string search, int size, int page, out dynamic results) =>
                {
                    results = expectedResults;
                })
                .Returns(""); // Không có lỗi

            // Act
            var result = _controller.GetListPostPublic(textSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là Ok
            Assert.IsNotNull(result.Object); // Đảm bảo kết quả trả về không null
            var postList = result.Object.PostList as List<PostListPublic>;
            Assert.AreEqual(2, postList.Count); // Kiểm tra số lượng bài viết
            Assert.AreEqual("Post 1", postList[0].Title); // Kiểm tra tiêu đề bài viết
            Assert.AreEqual("Post 2", postList[1].Title); // Kiểm tra tiêu đề bài viết
        }


        [Test]
        public void GetListPostPublic_NoPostsFound_ReturnsError()
        {
            // Arrange
            string textSearch = "nonexistent"; // Từ khóa không có bài viết nào thỏa mãn
            int pageSize = 5;
            int currentPage = 1;

            dynamic expectedResults = new ExpandoObject();
            expectedResults.Total = 0;
            expectedResults.PostList = new List<PostListPublic>(); // Danh sách bài viết rỗng

            // Mock GetListPostPublic để trả về dữ liệu không có bài viết
            _mockPostService
                .Setup(x => x.GetListPostPublic(textSearch, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                .Callback((string search, int size, int page, out dynamic results) =>
                {
                    results = expectedResults;
                })
                .Returns(""); // Không có lỗi

            // Act
            var result = _controller.GetListPostPublic(textSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là Ok (có thể trả về kết quả mặc dù không có dữ liệu)
            Assert.AreEqual(0, result.Object.Total); // Kiểm tra tổng số bài viết là 0
            Assert.IsEmpty(result.Object.PostList); // Kiểm tra danh sách bài viết rỗng
        }

        [Test]
        public void GetListPostPublic_ServiceError_ReturnsError()
        {
            // Arrange
            string textSearch = "example";
            int pageSize = 5;
            int currentPage = 1;
            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Giả lập thông báo lỗi

            // Giả lập lỗi trong quá trình truy vấn
            _mockPostService
                .Setup(x => x.GetListPostPublic(textSearch, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                .Callback((string search, int size, int page, out dynamic results) =>
                {
                    results = null; // Giả lập trả về null do lỗi
                })
                .Returns(expectedErrorMessage); // Trả về lỗi giả lập

            // Act
            var result = _controller.GetListPostPublic(textSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi
        }

    }
}
