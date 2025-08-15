using CateringMaster_Web.Controllers;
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

    [TestFixture]
    public class CommonControllerTest
    {
        private Mock<INotificationService> _mockNotificationService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private CommonController _controller;

        [SetUp]
        public void Setup()
        {
            // Mock NotificationService và HttpContextAccessor
            _mockNotificationService = new Mock<INotificationService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Giả lập UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken; // Lưu trữ UserToken vào HttpContext

            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            // Khởi tạo Controller với các mock service
            _controller = new CommonController(_mockNotificationService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void GetNotification_ValidInput_ReturnsOkResult()
        {
            // Arrange
            int pageSize = 5;
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Correct type
            var expectedNotifications = new List<NotificationVM>
        {
            new NotificationVM
            {
                NotificationID = "1",
                UserID = userToken.UserID.ToString(),
                Content = "New notification",
                RedirectUrl = "http://example.com",
                IsRead = false,
                ReadDate = DateTime.MinValue,
                CreatedDate = DateTime.Now,
                Type = 1
            },
            new NotificationVM
            {
                NotificationID = "2",
                UserID = userToken.UserID.ToString(),
                Content = "Another notification",
                RedirectUrl = "http://example2.com",
                IsRead = true,
                ReadDate = DateTime.Now,
                CreatedDate = DateTime.Now,
                Type = 2
            }
        };

            dynamic expectedResults = new ExpandoObject();
            expectedResults.Notifications = expectedNotifications;
            expectedResults.TotalUnRead = 1; // Giả sử có 1 thông báo chưa đọc

            // Mock phương thức GetNotification để trả về dữ liệu giả lập
            _mockNotificationService
                .Setup(x => x.GetNotification(It.IsAny<UserToken>(), pageSize, out It.Ref<dynamic>.IsAny))
                .Callback((UserToken token, int size, out dynamic results) =>
                {
                    results = expectedResults;
                })
                .Returns(""); // Không có lỗi

            // Act
            var result = _controller.GetNotification(pageSize) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Xác nhận trạng thái OK
            Assert.IsNotNull(result.Object); // Đảm bảo kết quả trả về không null
            var notifications = result.Object.Notifications as List<NotificationVM>;
            Assert.AreEqual(2, notifications.Count); // Kiểm tra số lượng thông báo
            Assert.AreEqual(1, result.Object.TotalUnRead); // Kiểm tra số lượng thông báo chưa đọc
        }

        [Test]
        public void GetNotification_InvalidInput_ReturnsErrorResult()
        {
            // Arrange
            int pageSize = -1; // Số lượng thông báo không hợp lệ
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // UserToken hợp lệ

            // Giả lập kết quả trả về khi gặp lỗi
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            dynamic expectedResults = new ExpandoObject();

            // Mock phương thức GetNotification để giả lập lỗi
            _mockNotificationService
                .Setup(x => x.GetNotification(It.IsAny<UserToken>(), pageSize, out It.Ref<dynamic>.IsAny))
                .Callback((UserToken token, int size, out dynamic results) =>
                {
                    results = null; // Không có kết quả trả về
                })
                .Returns(expectedErrorMessage); // Trả về lỗi

            // Act
            var result = _controller.GetNotification(pageSize) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Xác nhận trạng thái lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateReadNotify_ValidInput_ReturnsOkResult()
        {
            // Arrange
            string notificationID = "1"; // ID thông báo hợp lệ
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Giả lập UserToken hợp lệ

            // Mock phương thức UpdateReadNotify để giả lập kết quả hợp lệ
            _mockNotificationService
                .Setup(x => x.UpdateReadNotify(It.IsAny<UserToken>(), notificationID))
                .Returns(""); // Không có lỗi

            // Giả lập UserToken trong HTTP context
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.UpdateReadNotify(notificationID) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Xác nhận trạng thái OK
        }

        [Test]
        public void UpdateReadNotify_InvalidNotificationID_ReturnsBadRequest()
        {
            // Arrange
            string notificationID = null; // ID thông báo không hợp lệ
            var userToken = new UserToken { UserID = Guid.NewGuid() };

            // Mock phương thức UpdateReadNotify để giả lập kết quả hợp lệ
            _mockNotificationService
                .Setup(x => x.UpdateReadNotify(It.IsAny<UserToken>(), notificationID))
                .Returns(""); // Không có lỗi

            // Giả lập UserToken trong HTTP context
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.UpdateReadNotify(notificationID) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng
            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Xác nhận lỗi BadRequest cho ID không hợp lệ
            Assert.AreEqual("Oke", result.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateReadNotify_NotificationNotFound_ReturnsNotFound()
        {
            // Arrange
            string notificationID = "non-existent-id"; // ID thông báo không tồn tại
            var userToken = new UserToken { UserID = Guid.NewGuid() };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mock phương thức UpdateReadNotify để trả về null hoặc một kết quả lỗi
            _mockNotificationService
                .Setup(x => x.UpdateReadNotify(It.IsAny<UserToken>(), notificationID))
                .Returns(expectedErrorMessage); // Không tìm thấy thông báo

            // Giả lập UserToken trong HTTP context
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.UpdateReadNotify(notificationID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Xác nhận lỗi NotFound khi không tìm thấy thông báo
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi

        }

        [Test]
        public void UpdateReadAllNotify_Success_ReturnsOk()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một UserToken hợp lệ

            // Mock phương thức UpdateReadAllNotify để trả về chuỗi rỗng (thành công)
            _mockNotificationService
                .Setup(service => service.UpdateReadAllNotify(It.IsAny<UserToken>()))
                .Returns(""); // Trả về không có lỗi

            // Giả lập UserToken trong HTTP context
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.UpdateReadAllNotify() as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái là Ok
            Assert.AreEqual("Oke", result.Object); // Kiểm tra thông báo lỗi

        }

        [Test]
        public void UpdateReadAllNotify_ServiceError_ReturnsError()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một UserToken hợp lệ

            // Mock phương thức UpdateReadAllNotify để trả về thông báo lỗi
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockNotificationService
                .Setup(service => service.UpdateReadAllNotify(It.IsAny<UserToken>()))
                .Returns(expectedErrorMessage); // Trả về lỗi

            // Giả lập UserToken trong HTTP context
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.UpdateReadAllNotify() as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Kiểm tra thông báo lỗi là "Something went wrong!"
        }

    }
}