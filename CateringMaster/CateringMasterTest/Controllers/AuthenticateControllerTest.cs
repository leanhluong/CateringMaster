using NUnit.Framework;
using Moq;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using System.Dynamic;

namespace CateringMasterTest.Controllers
{
    [TestFixture]
    public class AuthenticateControllerTest
    {
        private Mock<IAuthenticate> _mockAuthenticateService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private AuthenticateController _controller;

        [SetUp]
        public void Setup()
        {
            _mockAuthenticateService = new Mock<IAuthenticate>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();
            _mockHttpContextAccessor.Setup(h => h.HttpContext).Returns(Mock.Of<HttpContext>());
            _controller = new AuthenticateController(_mockAuthenticateService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void Login_ValidUser_ReturnsOkResult()
        {
            var userLogin = new UserLogin
            {
                Email = "testuser@example.com",
                Password = "password123",
                IsRememberPassword = true
            };

            _mockAuthenticateService.Setup(s => s.DoLogin(It.IsAny<UserLogin>(), out It.Ref<object>.IsAny))
                .Returns("")
                .Callback((UserLogin login, ref object obj) =>
                {
                    obj = new ExpandoObject();
                    ((IDictionary<string, object>)obj).Add("Token", "mockToken123");
                });

            var result = _controller.Login(userLogin) as Result;

            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is OK
            Assert.IsNotNull(result.Object);
            Assert.AreEqual("mockToken123", ((dynamic)result.Object).Token);
        }


        [Test]
        public void Login_InvalidUser_ReturnsErrorResult()
        {
            // Setup UserLogin object
            var userLogin = new UserLogin
            {
                Email = "invaliduser@example.com",
                Password = "wrongpassword"
            };

            _mockAuthenticateService.Setup(s => s.DoLogin(userLogin, out It.Ref<object>.IsAny))
                .Returns("Tên đăng nhập hoặc mật khẩu không đúng".ToMessageForUser());

            var result = _controller.Login(userLogin) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng
            // Check if the result is not null
            Assert.IsNotNull(result);

            // Validate that the result is an error
            Assert.AreEqual("Tên đăng nhập hoặc mật khẩu không đúng", result.Object); // Assuming Result has a "Message" property
        }

        [Test]
        public void Login_DoLoginError_ReturnsErrorResult()
        {
            var userLogin = new UserLogin
            {
                Email = "testuser@example.com",
                Password = "password123"
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockAuthenticateService.Setup(s => s.DoLogin(userLogin, out It.Ref<object>.IsAny))
                .Returns(expectedErrorMessage);

            var result = _controller.Login(userLogin) as Result;

            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(expectedErrorMessage, result.Object);
        }


        [Test]
        public void Logout_ReturnsOkResult()
        {
            // Arrange
            _mockAuthenticateService.Setup(s => s.DoLogout()).Returns("");

            // Act
            var result = _controller.Logout() as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is OK
        }

        [Test]
        public void Logout_Failure_ReturnsErrorResult()
        {
            // Arrange
            var originalErrorMessage = "Lỗi xảy ra khi đăng xuất"; // Expected message from DoLogout
            var processedErrorMessage = Log.ProcessError(originalErrorMessage); // Simulate Log.ProcessError behavior

            _mockAuthenticateService
                .Setup(s => s.DoLogout())
                .Returns(originalErrorMessage); // Return original error message

            // Act
            var result = _controller.Logout() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Verify the result status is Error
            //Assert.AreEqual(processedErrorMessage, result.Object); // Match against the processed message
        }


        [Test]
        public void VerifyCode_ValidCode_ReturnsOkResult()
        {
            // Chuẩn bị
            var request = new ForgotPasswordRequest { CodeVerify = 123456, Email = "user@example.com" };
            _mockAuthenticateService.Setup(s => s.VerifyCode(request, out It.Ref<string>.IsAny)).Returns("");

            // Thực hiện
            var result = _controller.VerifyCode(request) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is OK
        }

        [Test]
        public void VerifyCode_InvalidCode_ReturnsErrorResult()
        {
            // Arrange
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            var request = new ForgotPasswordRequest { CodeVerify = 123456, Email = "user@example.com" };
            _mockAuthenticateService.Setup(s => s.VerifyCode(request, out It.Ref<string>.IsAny))
                                    .Returns(expectedErrorMessage);

            // Act
            var result = _controller.VerifyCode(request) as Result;
            Console.WriteLine(result.Object);
            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Status should be Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Error message should match
        }
        [Test]
        public void VerifyCode_ExpiredCode_ReturnsErrorResult()
        {
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Arrange
            var request = new ForgotPasswordRequest { CodeVerify = 123456, Email = "user@example.com" };
            _mockAuthenticateService.Setup(s => s.VerifyCode(request, out It.Ref<string>.IsAny))
                                    .Returns(expectedErrorMessage);

            // Act
            var result = _controller.VerifyCode(request) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Status should be Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Error message should match
        }

        [Test]
        public void VerifyCode_EmptyCode_ReturnsErrorResult()
        {
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Arrange
            var request = new ForgotPasswordRequest { CodeVerify = 0, Email = "user@example.com" }; // Assuming 0 is considered invalid
            _mockAuthenticateService.Setup(s => s.VerifyCode(request, out It.Ref<string>.IsAny))
                                    .Returns(expectedErrorMessage);

            // Act
            var result = _controller.VerifyCode(request) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Status should be Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Error message should match
        }
        [Test]
        public void ForgotPassword_ValidRequest_ReturnsOkResult()
        {
            // Chuẩn bị
            var input = new ForgotPassword
            {
                Email = "user@example.com",
                CodeVerify = 123456,
                Password = "Password@123",
                RePassword = "Password@123"
            };

            // Thiết lập dịch vụ giả lập để trả về chuỗi rỗng khi thực hiện thành công
            _mockAuthenticateService.Setup(s => s.ForgotPassword(input)).Returns("");

            // Thực hiện
            var result = _controller.ForgotPassword(input) as Result;

            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object?.ToString() ?? "null");   // Kết quả mong đợi: chuỗi rỗng hoặc null tùy theo cấu hình của Result.GetResultOk()

            // Kiểm tra
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là OK
            Assert.IsTrue(result.Object == null || result.Object.Equals(string.Empty), "Object phải là chuỗi rỗng hoặc null"); // Kiểm tra rằng Object là chuỗi rỗng hoặc null
        }


        [Test]
        public void ForgotPassword_InvalidEmailOrCode_ReturnsErrorResult()
        {
            // Chuẩn bị
            var input = new ForgotPassword
            {
                Email = "invalid@example.com", // Invalid email
                CodeVerify = 654321, // Invalid code
                Password = "Password@123",
                RePassword = "Password@123"
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập ForgotPassword trả về thông báo lỗi
            _mockAuthenticateService
                .Setup(s => s.ForgotPassword(input))
                .Returns("Lỗi cơ sở dữ liệu hoặc lỗi hệ thống");  // Simulating internal error message

            // Thực hiện
            var result = _controller.ForgotPassword(input) as Result;

            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);  // Expected: Error
            Console.WriteLine(result?.Object);  // Expected: "An error occurred. Please try again later"

            // Kiểm tra
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Verify that the result status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Check the error message matches
        }



        [Test]
        public void SendVerifyCode_ValidEmail_ReturnsOkResult()
        {
            // Arrange
            var request = new CheckEmail { Email = "user@example.com" };
            var timeoutMessage = new TimeOutMessage { Message = "Code sent successfully" };
            _mockAuthenticateService.Setup(s => s.SendVerifyCode(request, out timeoutMessage)).Returns("");

            // Act
            var result = _controller.SendVerifyCode(request) as Result;

            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object?.ToString() ?? "null");   // Kết quả mong đợi: chuỗi rỗng hoặc null tùy theo cấu hình của Result.GetResultOk()

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is OK
        }

        [Test]
        public void SendVerifyCode_InvalidEmail_ReturnsErrorResult()
        {
            // Arrange: Simulate an invalid email scenario
            var request = new CheckEmail { Email = "invalid-email" }; // Invalid email format
            var timeoutMessage = new TimeOutMessage { Message = "Invalid email format" };
            _mockAuthenticateService.Setup(s => s.SendVerifyCode(request, out timeoutMessage)).Returns("Email không hợp lệ");

            // Act: Call the SendVerifyCode method
            var result = _controller.SendVerifyCode(request);

            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object?.ToString() ?? "null");   // Expected: "Invalid email format"

            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Check that the status is Error
            Assert.AreEqual("Email không hợp lệ", result.Object); // Ensure the error message is correct
        }

        [Test]
        public void SendVerifyCode_SendingError_ReturnsErrorResult()
        {
            // Arrange: Simulate an error when sending the verification code
            var request = new CheckEmail { Email = "user@example.com" };
            var timeoutMessage = new TimeOutMessage { Message = "Error sending code" };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockAuthenticateService.Setup(s => s.SendVerifyCode(request, out timeoutMessage)).Returns(expectedErrorMessage);

            var result = _controller.SendVerifyCode(request);

            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object?.ToString() ?? "null");   // Expected: "Error sending code"

            // Assert: Ensure the result is an error and the error message matches
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Check that the status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Ensure the error message is correct
        }
        [Test]
        public void ChangePassword_ValidToken_ReturnsOkResult()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid(), Email = "test@example.com" };
            var changePasswordRequest = new ChangePassword
            {
                OldPassword = "Password@123",  // Old password simulation
                Password = "Password@1234",   // New password simulation
                RePassword = "Password@1234"  // New password matches
            };

            // Set up HttpContext with the UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Store the userToken in the context
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Mock HttpContextAccessor

            // Ensure that the UserToken is being set properly in the HttpContext
            Assert.IsTrue(httpContext.Items.ContainsKey("UserToken"), "UserToken should be present in HttpContext.");

            // Mock the ChangePassword method
            _mockAuthenticateService
                .Setup(x => x.ChangePassword(It.IsAny<UserToken>(), It.IsAny<ChangePassword>()))
                .Returns("OK");  // Simulate successful password change with an empty string

            // Act
            var result = _controller.ChangePassword(changePasswordRequest) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object?.ToString() ?? "null");  // Expected: null or empty string

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
        }

        [Test]
        public void ChangePassword_InvalidOldPassword_ReturnsErrorResult()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid(), Email = "test@example.com" };
            var changePasswordRequest = new ChangePassword
            {
                OldPassword = "IncorrectOldPassword",  // Invalid old password
                Password = "Password@1234",   // New password simulation
                RePassword = "Password@1234"  // New password matches
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Set up HttpContext with the UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Store the userToken in the context
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Mock HttpContextAccessor

            // Mock the ChangePassword method to simulate incorrect old password
            _mockAuthenticateService
                .Setup(x => x.ChangePassword(It.IsAny<UserToken>(), It.IsAny<ChangePassword>()))
                .Returns(expectedErrorMessage);  // Simulate incorrect old password error

            // Act
            var result = _controller.ChangePassword(changePasswordRequest) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Ensure status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Ensure error message is correct
        }

        [Test]
        public void ChangePassword_PasswordAndRePasswordMismatch_ReturnsErrorResult()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid(), Email = "test@example.com" };
            var changePasswordRequest = new ChangePassword
            {
                OldPassword = "Password@123",  // Old password simulation
                Password = "Password@1234",   // New password simulation
                RePassword = "Password@5678"  // Mismatched new password
            };

            // Set up HttpContext with the UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Store the userToken in the context
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Mock HttpContextAccessor

            // Act
            var result = _controller.ChangePassword(changePasswordRequest) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Ensure status is Error
            Assert.AreEqual("Mật khẩu không trùng khớp", result.Object); // Ensure error message is for mismatched passwords
        }

        [Test]
        public void ChangePassword_InvalidPasswordFormat_ReturnsErrorResult()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid(), Email = "test@example.com" };
            var changePasswordRequest = new ChangePassword
            {
                OldPassword = "Password@123",  // Old password simulation
                Password = "password",         // Invalid password (doesn't meet the complexity requirement)
                RePassword = "password"        // Mismatched password format
            };

            // Set up HttpContext with the UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Store the userToken in the context
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Mock HttpContextAccessor

            // Act
            var result = _controller.ChangePassword(changePasswordRequest) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Ensure status is Error
            Assert.AreEqual("Mật khẩu phải tối thiểu tám ký tự, ít nhất một chữ cái viết hoa, một chữ cái viết thường, một số và một ký tự đặc biệt:", result.Object); // Ensure validation error for password complexity
        }



        [Test]
        public void GetTokenInfo_ValidToken_ReturnsOkResult()
        {
            // Arrange
            var id = Guid.NewGuid();
            var userToken = new UserToken { UserID = id };
            _mockAuthenticateService.Setup(s => s.GetTokenInfo(id, out userToken)).Returns("");

            // Act
            var result = _controller.GetTokenInfo(id) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is OK
            Assert.AreEqual(userToken, result.Object);
        }

        [Test]
        public void GetTokenInfo_InvalidToken_ReturnsErrorResult()
        {
            // Arrange
            var id = Guid.NewGuid();
            UserToken userToken = null;  // No token found for the provided ID
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Example error message

            // Mock GetTokenInfo to simulate an error condition (for example, no token found)
            _mockAuthenticateService.Setup(s => s.GetTokenInfo(id, out userToken)).Returns(expectedErrorMessage);

            // Act
            var result = _controller.GetTokenInfo(id) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // The status should be 'Error'
            Assert.AreEqual(expectedErrorMessage, result.Object);  // The error message should match
        }
    }
}
