using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.RoleVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class RoleControllerTest
    {
        private Mock<IRoleService> _mockRoleService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private RoleController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockRoleService = new Mock<IRoleService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một userToken giả lập
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Lưu trữ userToken trong Items
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            // Khởi tạo Controller
            _controller = new RoleController(_mockRoleService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void GetListRole_ValidRoles_ReturnsOkResult()
        {
            // Arrange
            var expectedRoles = new List<ListRoleVM>
        {
            new ListRoleVM { RoleID = "1", RoleName = "Admin" },
            new ListRoleVM { RoleID = "2", RoleName = "User" }
        };

            // Mock the service method to return the expected roles
            _mockRoleService
                .Setup(x => x.ListCustomer(out It.Ref<List<ListRoleVM>>.IsAny))
                .Callback((out List<ListRoleVM> roles) =>
                {
                    roles = expectedRoles;
                })
                .Returns(""); // No error

            // Act
            var result = _controller.GetList() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is Ok
            Assert.IsNotNull(result.Object); // Ensure the object is not null
        }

        [Test]
        public void GetListRole_InvalidCase_ReturnsErrorResult()
        {
            // Arrange
            string expectedErrorMsg = "Error retrieving roles"; // Mock error message
            List<ListRoleVM> expectedRoles = null; // No roles returned
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Expected error message

            // Mock the service method to simulate an error
            _mockRoleService
                .Setup(x => x.ListCustomer(out It.Ref<List<ListRoleVM>>.IsAny))
                .Callback((out List<ListRoleVM> roles) =>
                {
                    roles = expectedRoles; // Simulate no roles returned
                })
                .Returns(errorMessage); // Return an error message

            // Act
            var result = _controller.GetList() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check if the result status is Error
            Assert.AreEqual(errorMessage, result.Object); // Ensure the error message matches
        }
    }
}