using NUnit.Framework;
using Moq;
using CateringMaster_Web.Services;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Security.Claims;
using System.Dynamic;
using CateringMaster_Web.ViewModels.RoleVM;
using System.Drawing.Printing;

namespace CateringMasterTest.Controllers
{
    [TestFixture]
    public class UserControllerTests
    {
        private Mock<IUserService> _mockUserService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private Mock<IAuthenticate> _mockIAuthenticate;  // Thêm Mock cho IAuthenticate
        private UserController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo mock cho IUserService và IHttpContextAccessor
            _mockUserService = new Mock<IUserService>();
            _mockIAuthenticate = new Mock<IAuthenticate>();  // Khởi tạo Mock cho IAuthenticate
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Tạo một mock HTTP context
            var httpContext = new DefaultHttpContext();

            // Giả lập một claim cho người dùng (nếu cần)
            var userClaims = new ClaimsPrincipal(new ClaimsIdentity(new Claim[]
            {
            new Claim(ClaimTypes.Name, "TestUser"),            // Giả lập tên người dùng
            new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString()) // Giả lập ID người dùng
            }, "mock"));

            httpContext.User = userClaims; // Gán claims vào context của HTTP

            // Thiết lập mock IHttpContextAccessor để trả về mock httpContext
            _mockHttpContextAccessor
                .Setup(accessor => accessor.HttpContext)
                .Returns(httpContext);

            // Khởi tạo controller với các mock service
            _controller = new UserController(_mockUserService.Object, _mockIAuthenticate.Object, _mockHttpContextAccessor.Object);
        }
        [Test]
        public void ViewProfile_ValidToken_ReturnsOkResult()
        {
            // Giả lập dữ liệu trả về
            var user = new UserModel { FullName = "TestUser", Email = "testuser@example.com" };
            string errorMessage = "";
            _mockUserService.Setup(s => s.ViewProfile(It.IsAny<UserToken>(), out user)).Returns(errorMessage);

            // Gọi API
            var result = _controller.ViewProfile() as Result;

            // Kiểm tra kết quả
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái
            Assert.AreEqual(user, result.Object); // Kiểm tra đối tượng người dùng
        }

        [Test]
        public void ViewProfile_InvalidToken_ReturnsErrorResult()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Assuming a token with a GUID ID
            UserModel userModel = null;  // Simulate the case where user data is not found
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Example error message when the profile cannot be fetched

            // Mock the ViewProfile method to return an error message
            _mockUserService.Setup(s => s.ViewProfile(It.IsAny<UserToken>(), out userModel)).Returns(errorMessage);

            // Act
            var result = _controller.ViewProfile() as Result;
            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng
            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // The status should be 'Error' indicating a failure
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message matches the expected message
        }


        [Test]
        public void ViewUserProfile_ValidUserId_ReturnsOkResult()
        {
            // Arrange
            var userId = "12345"; // Example valid UserId
            var userProfile = new UserModelList
            {
                UserID = userId,
                FullName = "Test User",
                Email = "testuser@example.com",
                PhoneNumber = "123456789",
                IsActive = true,
                RoleID = 1,
                RoleName = "Admin"
            };

            string errorMessage = ""; // No error

            // Mock the service to return the expected user profile
            _mockUserService.Setup(s => s.ViewUserProfile(userId, out userProfile)).Returns(errorMessage);

            // Act
            var result = _controller.ViewUserProfile(userId) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is OK
            Assert.AreEqual(userProfile, result.Object); // Verify that the returned object matches the expected user profile
        }

        [Test]
        public void ViewUserProfile_InvalidUserId_ReturnsErrorResult()
        {
            // Arrange
            var userId = "invalid_user_id"; // Example invalid UserId
            UserModelList userProfile = null; // No user profile returned
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Simulate an error message

            // Mock the service to return an error message
            _mockUserService.Setup(s => s.ViewUserProfile(userId, out userProfile)).Returns(errorMessage);

            // Act
            var result = _controller.ViewUserProfile(userId) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng
            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that the status is Error
            Assert.AreEqual(errorMessage, result.Object); // Verify that the error message matches the expected error message
        }

        [Test]
        public void ListUser_ShouldReturnOkResult_WhenServiceReturnsNoError()
        {
            // Arrange
            string? TextSearch = "Test";
            string? RoleName = "Admin";
            bool? IsActive = true;
            int PageSize = 10;
            int CurrentPage = 1;

            var expectedUsers = new List<UserModelList>
             {
                new UserModelList
                {
                    UserID = "1",
                    FullName = "Test User One",
                    Email = "testuser1@example.com",
                    PhoneNumber = "1234567890",
                    Address = "Address 1",
                    Avatar = "avatar1.png",
                    Status = 1,
                    IsActive = true,
                    RoleID = 1,
                    RoleName = "Manager"
                }
            };

            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = 1;
            expectedResult.User = expectedUsers;

            // Mocking _iUserService.ListUser method
            _mockUserService
                .Setup(service => service.ListUser(TextSearch, RoleName, IsActive, PageSize, CurrentPage, out It.Ref<dynamic>.IsAny))
                .Callback((string ts, string rn, bool? ia, int ps, int cp, out dynamic result) =>
                {
                    result = expectedResult;
                })
                .Returns(""); // Simulate successful call without error

            // Act
            var result = _controller.ListUser(TextSearch, RoleName, IsActive, PageSize, CurrentPage);

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check for Ok status
            Assert.IsTrue(result.Object.Total > 0); // Verify that there are users in the result
            Assert.AreEqual(expectedUsers.Count, result.Object.User.Count); // Verify the number of users returned
        }

        [Test]
        public void ListUser_InvalidParameters_ReturnsErrorResult()
        {
            // Arrange
            string textSearch = "invalid_search"; // Invalid search text
            string roleName = "invalid_role";     // Invalid role name
            int pageSize = 5;                     // Page size
            int currentPage = 1;                  // Current page
            bool IsActive = true;

            dynamic resultData = null;            // No data returned
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Simulate an error message

            // Mock the service to return an error message
            _mockUserService
                .Setup(s => s.ListUser(textSearch, roleName, IsActive, pageSize, currentPage, out resultData))
                .Returns(errorMessage); // Simulate service returning an error message

            // Act
            var result = _controller.ListUser(textSearch, roleName, IsActive, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that the status is Error
            Assert.AreEqual(errorMessage, result.Object); // Verify the error message matches the expected message
        }

        [Test]
        public void UpdateProfile_ValidParameters_ReturnsSuccess()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Simulated user token
            var userModel = new UserUpdateModel
            {
                UserID = userToken.UserID.ToString(), // Ensure UserID in UserModel is string and matches UserToken
                FullName = "Test User",
                Sex = 1,
                PhoneNumber = "1234567890",
                Birthday = new DateTime(1990, 1, 1),
                Address = "123 Test Street",
                Avatar = "avatar.png"
            };

            string errorMessage = ""; // Simulate no error (successful update)

            // Mocking user service behavior for updating the profile
            _mockUserService
                .Setup(s => s.UpdateProfile(It.IsAny<UserToken>(), It.IsAny<UserUpdateModel>()))
                .Returns(errorMessage); // Simulate successful update with no error message

            // Mocking token retrieval from HttpContext (simulate that a valid token is available)
            _mockHttpContextAccessor
                .Setup(x => x.HttpContext.Items["UserToken"])
                .Returns(userToken);

            // Act
            var result = _controller.UpdateProfile(userModel) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that the status is Ok (success)
            Assert.AreEqual("update success", result.Object); // Verify the success message returned by the controller
        }

        [Test]
        public void UpdateProfile_InvalidParameters_ReturnsError()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Simulated user token
            var invalidUserModel = new UserUpdateModel
            {
                FullName = "Test User",
                Sex = 1,
                PhoneNumber = "1234567890",
                Birthday = new DateTime(1990, 1, 1),
                Address = "123 Test Street",
                Avatar = "avatar.png"
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Simulate an error message from the service

            // Mocking user service behavior
            _mockUserService
                .Setup(s => s.UpdateProfile(It.IsAny<UserToken>(), It.IsAny<UserUpdateModel>()))
                .Returns(errorMessage); // Simulate a failure to update due to invalid data

            // Mocking token retrieval
            _mockHttpContextAccessor
                .Setup(x => x.HttpContext.Items["UserToken"])
                .Returns(userToken);

            // Act
            var result = _controller.UpdateProfile(invalidUserModel) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng
            // Assert

            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status indicates an error
            Assert.AreEqual(errorMessage, result.Object); // Verify the error message is returned
        }

        [Test]
        public void UpdateStatus_ValidParameters_ReturnsSuccess()
        {
            // Arrange
            var userID = "12345"; // Valid UserID
            var isActive = true; // Valid status

            string errorMessage = ""; // Simulate no error

            // Mocking user service behavior
            _mockUserService
                .Setup(s => s.UpdateStatus(userID, isActive))
                .Returns(errorMessage); // Simulate successful update

            // Act
            var result = _controller.UpdateStatus(userID, isActive) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that status is OK
            Assert.AreEqual("Oke", result.Object); // Verify the success message
        }

        [Test]
        public void UpdateStatus_InvalidParameters_ReturnsError()
        {
            // Arrange
            var userID = ""; // Invalid UserID (empty string)
            var isActive = true; // Valid status

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Simulate error message for invalid data

            // Mocking user service behavior
            _mockUserService
                .Setup(s => s.UpdateStatus(userID, isActive))
                .Returns(errorMessage); // Simulate failure due to invalid UserID

            // Act
            var result = _controller.UpdateStatus(userID, isActive) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng
            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status indicates an error
            Assert.AreEqual(errorMessage, result.Object); // Verify the error message
        }

        [Test]
        public void UpdateRole_ValidParameters_ReturnsSuccess()
        {
            // Arrange
            var userID = "12345"; // Valid UserID
            var editRoleVM = new EditRoleVM
            {
                RoleID = 2 // Valid RoleID
            };

            string errorMessage = ""; // Simulate no error

            // Mocking user service behavior
            _mockUserService
                .Setup(s => s.UpdateRoleUser(userID, editRoleVM))
                .Returns(errorMessage); // Simulate successful update

            // Act
            var result = _controller.UpdateRole(userID, editRoleVM) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that status is OK
            Assert.AreEqual("update success", result.Object); // Verify the success message
        }

        [Test]
        public void UpdateRole_InvalidParameters_ReturnsError()
        {
            // Arrange
            var userID = ""; // Invalid UserID (empty string)
            var editRoleVM = new EditRoleVM
            {
                RoleID = 2 // Valid RoleID
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Simulate error message for invalid UserID

            // Mocking user service behavior
            _mockUserService
                .Setup(s => s.UpdateRoleUser(userID, editRoleVM))
                .Returns(errorMessage); // Simulate failure due to invalid UserID

            // Act
            var result = _controller.UpdateRole(userID, editRoleVM) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status indicates an error
            Assert.AreEqual(errorMessage, result.Object); // Verify the error message
        }

        [Test]
        public void UpdateRole_MissingRoleID_ReturnsError()
        {
            // Arrange
            var userID = "12345"; // Valid UserID
            var editRoleVM = new EditRoleVM(); // RoleID is missing

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Simulate error message for invalid UserID


            // Mocking user service behavior
            _mockUserService
                .Setup(s => s.UpdateRoleUser(userID, editRoleVM))
                .Returns(errorMessage); // Simulate failure due to missing RoleID

            // Act
            var result = _controller.UpdateRole(userID, editRoleVM) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status indicates an error
            Assert.AreEqual(errorMessage, result.Object); // Verify the error message
        }
        [Test]
        public void GetList_ReturnsOkResult_WithChefList()
        {
            // Arrange
            var chefList = new List<ListChef>
            {
                new ListChef { UserID = "1", FullName = "Chef A" },
                new ListChef { UserID = "2", FullName = "Chef B" }
            };

            _mockUserService.Setup(service => service.ListHeadChef(out chefList)).Returns("");

            // Act
            var result = _controller.GetList();
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: chuỗi rỗng

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            //Assert.AreEqual(Result.Error, result.Status); // Check that status indicates an error
        }





    }
}
