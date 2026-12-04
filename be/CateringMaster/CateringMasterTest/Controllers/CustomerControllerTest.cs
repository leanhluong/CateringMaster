using Castle.Core.Resource;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    [TestFixture]
    public class CustomerControllerTest
    {
        private Mock<ICustomerService> _mockCustomerService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private CustomerController _controller;
        private UserToken _userToken;

        [SetUp]
        public void Setup()
        {
            _mockCustomerService = new Mock<ICustomerService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            _userToken = new UserToken { UserID = Guid.NewGuid() }; // Sử dụng _userToken thay vì khai báo biến cục bộ

            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = _userToken;  // Lưu trữ _userToken trong Items
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            _controller = new CustomerController(_mockCustomerService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void CreateCustomer_Success_ReturnsSuccessMessage()
        {
            // Arrange
            var customerAddModel = new CustomerAddModel
            {
                CompanyName = "Test Company",
                Email = "test@company.com",
                PhoneNumber = "123456789",
                Address = "Test Address",
                Taxcode = "1234567890",
                Img = "test-image.jpg"
            };

            string expectedMessage = "Create new Customer successful".ToMessageForUser();

            _mockCustomerService
                .Setup(s => s.InsertCustomer(It.IsAny<CustomerAddModel>()))
                .Returns("");

            // Act
            var result = _controller.CreateCustomer(customerAddModel) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: success message

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Ensure status is Ok
            Assert.AreEqual(expectedMessage, result.Object); // Ensure the success message is as expected
        }

        [Test]
        public void CreateCustomer_Failure_ReturnsErrorMessage()
        {
            // Arrange
            var customerAddModel = new CustomerAddModel
            {
                CompanyName = "Test Company",
                Email = "test@company.com",
                PhoneNumber = "123456789",
                Address = "Test Address",
                Taxcode = "1234567890",
                Img = "test-image.jpg"
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock the InsertCustomer method to return an error message
            _mockCustomerService
                .Setup(s => s.InsertCustomer(It.IsAny<CustomerAddModel>()))
                .Returns(errorMessage); // Simulate error during customer creation

            // Act
            var result = _controller.CreateCustomer(customerAddModel) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: error message

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Ensure status is Error
            Assert.AreEqual(errorMessage, result.Object); // Ensure the error message is as expected
        }



        [Test]
        public void ListCustomer_Success_ReturnsCustomerList()
        {
            // Arrange
            string? textSearch = "Test Company";
            string? headChef = null;
            bool? isActive = true;
            int currentPage = 1;
            int pageSize = 10;

            // Mock data
            var customers = new List<Customer>
        {
            new Customer
            {
                CustomerId = Guid.NewGuid(),
                CompanyName = "Test Company",
                Email = "test@company.com",
                PhoneNumber = "123456789",
                Address = "Test Address",
                IsActive = true
            }
        };

            dynamic result = new ExpandoObject();
            result.Total = 1;
            result.customers = customers;

            // Mock the service method to return the expected result
            _mockCustomerService
                .Setup(s => s.ListCustomer(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out result))
                .Returns(""); // Return empty string indicating success

            // Act
            var response = _controller.ListCustomer(textSearch, headChef, isActive, currentPage, pageSize) as Result;

            // Output for debugging
            Console.WriteLine(response?.Status);   // Expected: Ok
            Console.WriteLine(response?.Object);   // Expected: customer list and total count

            // Assert
            Assert.IsNotNull(response); // Ensure the response is not null
            Assert.AreEqual(Result.Ok, response.Status); // Check for success status
            Assert.IsNotNull(response.Object); // Ensure the result contains customer data
            Assert.AreEqual(1, ((dynamic)response.Object).Total); // Ensure total is correct
            Assert.AreEqual(1, ((List<Customer>)((dynamic)response.Object).customers).Count); // Ensure customer count is correct
        }

        [Test]
        public void ListCustomer_Failure_ReturnsErrorMessage()
        {
            // Arrange
            string? textSearch = "Test Company";
            string? headChef = null;
            bool? isActive = true;
            int currentPage = 1;
            int pageSize = 10;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service to return an error message
            _mockCustomerService
                .Setup(s => s.ListCustomer(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var response = _controller.ListCustomer(textSearch, headChef, isActive, currentPage, pageSize) as Result;

            // Output for debugging
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: error message

            // Assert
            Assert.IsNotNull(response); // Ensure the response is not null
            Assert.AreEqual(Result.Error, response.Status); // Ensure the status is Error
            Assert.AreEqual(errorMessage, response.Object); // Ensure the error message is correct
        }


        [Test]
        public void ViewCustomer_ValidCustomerId_ReturnsCustomerDetails()
        {
            // Arrange
            string customerId = Guid.NewGuid().ToString(); // Tạo CustomerId giả lập
            var expectedCustomer = new Customer
            {
                CustomerId = Guid.Parse(customerId),
                CompanyName = "Test Company",
                Email = "test@example.com",
                PhoneNumber = "123456789",
                Address = "123 Test St",
                RepresentID = "RepresentID"
            };

            // Thiết lập mock service để trả về thông tin khách hàng
            string message = ""; // Giả lập không có lỗi
            _mockCustomerService
                .Setup(s => s.ViewCustomer(customerId, out expectedCustomer))
                .Returns(message);

            // Act
            var result = _controller.ViewCustomer(customerId) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là OK
            Assert.IsNotNull(result.Object); // Đảm bảo Object không null
            Assert.IsInstanceOf<Customer>(result.Object); // Kiểm tra kiểu là Customer

            // Kiểm tra nội dung của kết quả
            var returnedCustomer = (Customer)result.Object;
            Assert.AreEqual(expectedCustomer.CustomerId, returnedCustomer.CustomerId); // Kiểm tra ID
            Assert.AreEqual(expectedCustomer.CompanyName, returnedCustomer.CompanyName); // Kiểm tra tên công ty
            Assert.AreEqual(expectedCustomer.Email, returnedCustomer.Email); // Kiểm tra email
            Assert.AreEqual(expectedCustomer.PhoneNumber, returnedCustomer.PhoneNumber); // Kiểm tra số điện thoại
            Assert.AreEqual(expectedCustomer.Address, returnedCustomer.Address); // Kiểm tra địa chỉ
        }


        [Test]
        public void ViewCustomer_CustomerNotFound_ReturnsErrorMessage()
        {
            // Arrange
            string customerId = Guid.NewGuid().ToString(); // Tạo CustomerId giả lập
            Customer customer = null; // Không có khách hàng trả về

            // Giả lập thông báo lỗi từ dịch vụ khi không tìm thấy khách hàng
            string message = "An error occurred. Please try again later (error has been reported to admin) [#0]";
            _mockCustomerService
                .Setup(s => s.ViewCustomer(customerId, out customer))
                .Returns(message); // Trả về thông báo lỗi

            // Act
            var result = _controller.ViewCustomer(customerId) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual(message, result.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void ViewCustomer_InvalidCustomerId_ReturnsErrorMessage()
        {
            // Arrange
            string customerId = ""; // Tham số không hợp lệ (rỗng)

            // Giả lập không có khách hàng và trả về thông báo lỗi
            string message = "An error occurred. Please try again later (error has been reported to admin) [#0]";
            _mockCustomerService
                .Setup(s => s.ViewCustomer(customerId, out It.Ref<Customer>.IsAny))
                .Returns(message); // Trả về thông báo lỗi

            // Act
            var result = _controller.ViewCustomer(customerId) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual(message, result.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateCustomer_ValidData_ReturnsSuccess()
        {
            // Arrange
            var customer = new CustomerModelEdit
            {
                CustomerID = "123",
                CompanyName = "Updated Company",
                PhoneNumber = "987654321",
                Address = "Updated Address",
                Taxcode = "1234567890",
                Img = "new-image.jpg"
            };

            string successMessage = ""; // Simulate successful update with an empty string
            _mockCustomerService
                .Setup(s => s.UpdateCustomer(It.IsAny<CustomerModelEdit>()))
                .Returns(successMessage); // Simulate successful update with no error message

            // Act
            var result = _controller.UpdateCustomer(customer) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "update success"

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that status is Ok
            Assert.AreEqual("update success", result.Object); // Check that message is "update success"
        }

        [Test]
        public void UpdateCustomer_Failure_ReturnsError()
        {
            // Arrange
            var customer = new CustomerModelEdit
            {
                CustomerID = "123",
                CompanyName = "Updated Company",
                PhoneNumber = "987654321",
                Address = "Updated Address"
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Giả lập thông báo lỗi khi không tìm thấy khách hàng
            _mockCustomerService
                .Setup(s => s.UpdateCustomer(It.IsAny<CustomerModelEdit>()))
                .Returns(errorMessage); // Simulate failure to update with an error message

            // Act
            var result = _controller.UpdateCustomer(customer) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: Error message

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status is Error
            Assert.AreEqual(errorMessage, result.Object); // Check that error message is returned
        }


        [Test]
        public void AssignChef_ValidData_ReturnsSuccess()
        {
            // Arrange
            var chefAssignment = new AssignChef
            {
                CustomerID = "123",
                HeadChefID = "456"
            };

            string successMessage = ""; // Simulate successful assignment with an empty string
            _mockCustomerService
                .Setup(s => s.AssignChef(It.IsAny<AssignChef>()))
                .Returns(successMessage); // Simulate successful chef assignment with no error message

            // Act
            var result = _controller.AssignChef(chefAssignment) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "update success"

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that status is Ok
            Assert.AreEqual("update success", result.Object); // Check that message is "update success"
        }

        [Test]
        public void AssignChef_Failure_ReturnsError()
        {
            // Arrange
            var chefAssignment = new AssignChef
            {
                CustomerID = "123",
                HeadChefID = "456"
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Giả lập thông báo lỗi khi không tìm thấy khách hàng

            _mockCustomerService
                .Setup(s => s.AssignChef(It.IsAny<AssignChef>()))
                .Returns(errorMessage); // Simulate failure to assign chef with an error message

            // Act
            var result = _controller.AssignChef(chefAssignment) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: Error message

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status is Error
            Assert.AreEqual(errorMessage, result.Object); // Check that error message is returned
        }


        [Test]
        public void UpdateStatus_ValidData_ReturnsSuccess()
        {
            // Arrange
            var cancelCusVM = new CancelCusVM
            {
                CustomerID = "123",
                Reason = "Customer requested cancellation"
            };

            // Simulate successful message from the service
            string successMessage = ""; // Simulate no error message
            _mockCustomerService
                .Setup(s => s.UpdateStatus(It.IsAny<UserToken>(), It.IsAny<CancelCusVM>()))
                .Returns(successMessage); // Simulate successful update with no error message

            // Act
            var result = _controller.UpdateStatus(cancelCusVM) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "Oke"

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that status is Ok
            Assert.AreEqual("Oke", result.Object); // Check that message is "Oke"
        }

        [Test]
        public void UpdateStatus_InvalidData_ReturnsError()
        {
            // Arrange
            var cancelCusVM = new CancelCusVM
            {
                CustomerID = "123",
                Reason = ""
            };

            // Simulate an error message from the service (for example, an empty reason is not allowed)
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Giả lập thông báo lỗi khi không tìm thấy khách hàng

            _mockCustomerService
                .Setup(s => s.UpdateStatus(It.IsAny<UserToken>(), It.IsAny<CancelCusVM>()))
                .Returns(errorMessage); // Simulate failure in the service

            // Act
            var result = _controller.UpdateStatus(cancelCusVM) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: "Reason is required."

            // Assert
            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that status is Error
            Assert.AreEqual(errorMessage, result.Object); // Check that the error message is returned
        }

        [Test]
        public void ViewDetaiProfile_ReturnsCustomer_WhenSuccessful()
        {
            // Arrange
            var customer = new Customer
            {
                CustomerId = Guid.NewGuid(),
                CompanyName = "Test Company",
                CustomerCode = "123",
                Email = "test@company.com",
                PhoneNumber = "1234567890",
                Address = "123 Test St.",
                RepresentID = "Represent123",
                HeadChefID = "Chef123",
                Taxcode = "Tax123",
                RepresentFullName = "John Doe",
                HeadChefFullName = "Jane Doe",
                IsActive = true,
                ContractStatus = 1,
                ContractID = "Contract123"
            };

            string successMsg = ""; // No error message, successful
            _mockCustomerService.Setup(service => service.ViewCustomer(It.IsAny<string>(), out customer))
                .Returns(successMsg);

            // Act
            var result = _controller.ViewDetaiProfile();

            Assert.IsNotNull(result); // Ensure result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check that status is Error
            Assert.AreEqual("", result.Object); // Check that the error message is returned
        }

    }
}
