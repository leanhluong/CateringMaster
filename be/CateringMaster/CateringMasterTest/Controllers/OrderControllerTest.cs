using CateringMaster_Web.Constant;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.Order;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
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
    public class OrderControllerTest
    {
        private Mock<IOrderService> _mockOrderService;
        private Mock<ICommonService> _mockCommonService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private OrderController _controller;

        [SetUp]
        public void Setup()
        {
            _mockOrderService = new Mock<IOrderService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();
            _mockCommonService = new Mock<ICommonService>();

            // Setup a dummy UserToken
            var httpContext = new DefaultHttpContext();
            var userToken = new UserToken { UserID = Guid.NewGuid() };

            // Make sure HttpContext.Items is set correctly
            httpContext.Items["UserToken"] = userToken;

            // Mock HttpContext accessor to return the configured httpContext
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            // Create an instance of MenuController
            _controller = new OrderController(
                 _mockOrderService.Object,
                 _mockHttpContextAccessor.Object,
                 _mockCommonService.Object // Pass the mocked ICommonService
             );
        }


        [Test]
        public void GetInforToOrder_Success_ReturnsOkResult()
        {
            // Arrange
            DateTime orderDate = DateTime.Now;  // Use current date for order
            var customer = new CustomerInforOrderVM
            {
                ContractID = "C123",
                ContractCode = "CT123",
                CustomerID = Guid.NewGuid(),
                CompanyName = "Test Company",
                RepresentName = "John Doe",
                Taxcode = "123456789",
                Address = "Test Address",
                Email = "email@test.com",
                PhoneNumber = "1234567890",
                ContractStatus = 1,  // ACTIVE
                //MenuID = "M123",
                //FoodList = new List<string> { "Food1", "Food2" }
            };

            var meals = new List<MealsOrderVM>
                {
                    new MealsOrderVM
                    {
                        MealID = "M1",
                        MealTypeID = 1,
                        MealTypeName = "Breakfast",
                        TimeBegin = "07:00",
                        TimeEnd = "09:00",
                        MealPrice = new List<MealPriceVM>
                        {
                            new MealPriceVM { MealPriceID = "P1", Price = 100 }
                        }
                    }
                };

            dynamic result = new ExpandoObject();
            result.Customer = customer;
            result.Meal = meals;

            // Setup the mock service to return a successful response
            _mockOrderService
                .Setup(x => x.GetInforToOrder(It.IsAny<UserToken>(), It.IsAny<DateTime>(), out result))
                .Returns("");

            // Act
            var apiResult = _controller.GetInforToOrder(orderDate);

            // Assert
            Assert.IsInstanceOf<Result>(apiResult);
            var resultOk = apiResult as Result;
            Assert.IsNotNull(resultOk);
            Assert.AreEqual(result, resultOk?.Object); // Checking the Object instead of Data
        }

        [Test]
        public void GetInforToOrder_ContractInactive_ReturnsError()
        {
            // Arrange
            DateTime orderDate = DateTime.Now;
            var customer = new CustomerInforOrderVM
            {
                ContractStatus = 0,  // Inactive contract
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            dynamic result = new ExpandoObject();
            result.Customer = customer;

            // Mock the service to return an error message for inactive contract
            _mockOrderService
                .Setup(x => x.GetInforToOrder(It.IsAny<UserToken>(), It.IsAny<DateTime>(), out result))
                .Returns(errorMessage);

            // Act
            var apiResult = _controller.GetInforToOrder(orderDate);

            // Assert
            Assert.IsInstanceOf<Result>(apiResult);
            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Error message
        }

        [Test]
        public void GetInforToOrder_NoMealsFound_ReturnsError()
        {
            // Arrange
            DateTime orderDate = DateTime.Now;
            var customer = new CustomerInforOrderVM
            {
                ContractStatus = 1,  // ACTIVE
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            dynamic result = new ExpandoObject();
            result.Customer = customer;
            result.Meal = new List<MealsOrderVM>();  // No meals

            // Mock the service to return an error when no meals are found
            _mockOrderService
                .Setup(x => x.GetInforToOrder(It.IsAny<UserToken>(), It.IsAny<DateTime>(), out result))
                .Returns(errorMessage);

            // Act
            var apiResult = _controller.GetInforToOrder(orderDate);

            // Assert
            Assert.IsInstanceOf<Result>(apiResult);
            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Error message
        }

        [Test]
        public void GetInforToOrder_NoMenuFound_ReturnsError()
        {
            // Arrange
            DateTime orderDate = DateTime.Now;
            var customer = new CustomerInforOrderVM
            {
                ContractStatus = 1,  // ACTIVE
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            dynamic result = new ExpandoObject();
            result.Customer = customer;

            // Mock the service to return an error when no menu is found
            _mockOrderService
                .Setup(x => x.GetInforToOrder(It.IsAny<UserToken>(), It.IsAny<DateTime>(), out result))
                .Returns(errorMessage);

            // Act
            var apiResult = _controller.GetInforToOrder(orderDate);

            // Assert
            Assert.IsInstanceOf<Result>(apiResult);
            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Error message
        }


        [Test]
        public void CheckIsCancel_Success_ReturnsOkResult_WithIsCancelTrue()
        {
            // Arrange
            string customerID = "C123";
            DateTime orderDate = DateTime.Now;
            string mealCateID = "M1";

            bool isCancel = true;

            _mockOrderService
                .Setup(x => x.CheckIsCancel(It.IsAny<UserToken>(), customerID, orderDate, mealCateID, out isCancel))
                .Returns(""); // No error message

            // Act
            var apiResult = _controller.CheckIsCancel(customerID, orderDate, mealCateID);

            // Assert
            Assert.IsNotNull(apiResult);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Ensure the result status is OK
            var resultOk = apiResult as Result;

            Console.WriteLine(apiResult.ToString());
            Assert.IsNotNull(apiResult.Object);  // Ensure Object is not null
        }

        [Test]
        public void CheckIsCancel_DatabaseError_ReturnsErrorResult()
        {
            // Arrange
            string customerID = "C123";
            DateTime orderDate = DateTime.Now;
            string mealCateID = "M1";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mock the service to simulate a database error
            _mockOrderService
                .Setup(x => x.CheckIsCancel(It.IsAny<UserToken>(), customerID, orderDate, mealCateID, out It.Ref<bool>.IsAny))
                .Returns(errorMessage); // Simulate database error

            // Act
            var apiResult = _controller.CheckIsCancel(customerID, orderDate, mealCateID);

            // Assert
            Assert.IsNotNull(apiResult);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Ensure the result status is Error

            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Check if the database error message is returned correctly
        }

        [Test]
        public void CheckIsCancel_InvalidData_ReturnsErrorResult()
        {
            // Arrange
            string customerID = "";  // Invalid customerID
            DateTime orderDate = DateTime.MinValue;  // Invalid orderDate
            string mealCateID = "M1";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mock the service to simulate invalid data
            _mockOrderService
                .Setup(x => x.CheckIsCancel(It.IsAny<UserToken>(), customerID, orderDate, mealCateID, out It.Ref<bool>.IsAny))
                .Returns(errorMessage); // Simulate invalid data error

            // Act
            var apiResult = _controller.CheckIsCancel(customerID, orderDate, mealCateID);

            // Assert
            Assert.IsNotNull(apiResult);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Ensure the result status is Error

            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Check if the invalid data error message is returned correctly
        }

        [Test]
        public void CheckIsCancel_ServiceError_ReturnsErrorResult()
        {
            // Arrange
            string customerID = "C123";
            DateTime orderDate = DateTime.Now;
            string mealCateID = "M1";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mock the service to simulate a service error
            _mockOrderService
                .Setup(x => x.CheckIsCancel(It.IsAny<UserToken>(), customerID, orderDate, mealCateID, out It.Ref<bool>.IsAny))
                .Returns(errorMessage); // Simulate service error

            // Act
            var apiResult = _controller.CheckIsCancel(customerID, orderDate, mealCateID);

            // Assert
            Assert.IsNotNull(apiResult);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Ensure the result status is Error

            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Check if the service error message is returned correctly
        }

        [Test]
        public void CheckIsCancel_GenericError_ReturnsErrorResult()
        {
            // Arrange
            string customerID = "C123";
            DateTime orderDate = DateTime.Now;
            string mealCateID = "M1";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mock the service to simulate a generic error
            _mockOrderService
                .Setup(x => x.CheckIsCancel(It.IsAny<UserToken>(), customerID, orderDate, mealCateID, out It.Ref<bool>.IsAny))
                .Returns(errorMessage); // Simulate generic error

            // Act
            var apiResult = _controller.CheckIsCancel(customerID, orderDate, mealCateID);

            // Assert
            Assert.IsNotNull(apiResult);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Ensure the result status is Error

            var resultError = apiResult as Result;
            Assert.IsNotNull(resultError);
            Assert.AreEqual(errorMessage, resultError?.Object);  // Check if the generic error message is returned correctly
        }

        [Test]
        public void CreateOrder_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new CreateOrderVM
            {
                Address = "123 Test Street",
                PhoneNumber = "0123456789", // Đúng định dạng theo RegularExpression
                Orderdate = DateTime.Now,
                Quantity = 2,
                Price = 100.5,
                Note = "Test order",
                MenuItems = new List<MenuItem>
        {
            new MenuItem
            {
                DishID = "M123",
                DishCategoryID = "Testdish",
            }
        }
            };

            // Mock the service to return success with no error message
            // Mô phỏng dịch vụ trả về thành công mà không có thông báo lỗi
            _mockOrderService
                .Setup(x => x.CreateOrder(It.IsAny<UserToken>(), input))
                .Returns("");  // Không có thông báo lỗi, trường hợp thành công

            // Act (Thực hiện gọi API)
            var apiResult = _controller.CreateOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
            Assert.AreEqual("OK", apiResult.Object);  // Đảm bảo thông báo kết quả là "OK"
        }

        [Test]
        public void CreateOrder_DatabaseError_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new CreateOrderVM
            {
                Address = "123 Test Street",
                PhoneNumber = "0123456789", // Đúng định dạng theo RegularExpression
                Orderdate = DateTime.Now,
                Quantity = 2,
                Price = 100.5,
                Note = "Test order",
                MenuItems = new List<MenuItem>
        {
            new MenuItem
            {
                DishID = "M123",
                DishCategoryID = "Testdish",
            }
        }
            };

            // Mô phỏng dịch vụ để mô phỏng lỗi cơ sở dữ liệu (ví dụ: lỗi khi chèn vào DB)
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockOrderService
                .Setup(x => x.CreateOrder(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Mô phỏng lỗi cơ sở dữ liệu

            // Act (Thực hiện gọi API)
            var apiResult = _controller.CreateOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void CreateOrder_InvalidInput_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new CreateOrderVM
            {
                Address = "123 Test Street",
                PhoneNumber = "abc", // Đúng định dạng theo RegularExpression
                Orderdate = DateTime.MinValue,
                Quantity = 2,
                Price = 100.5,
                Note = "Test order",
                MenuItems = new List<MenuItem>
        {
            new MenuItem
            {
                DishID = "M123",
                DishCategoryID = "Testdish",
            }
        }
            };

            // Mô phỏng dịch vụ để trả về lỗi do dữ liệu đầu vào không hợp lệ
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockOrderService
                .Setup(x => x.CreateOrder(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Mô phỏng lỗi dữ liệu đầu vào không hợp lệ

            // Act (Thực hiện gọi API)
            var apiResult = _controller.CreateOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void CreateOrder_GenericError_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new CreateOrderVM
            {
                Address = "123 Test Street",
                PhoneNumber = "abc", // Đúng định dạng theo RegularExpression
                Orderdate = DateTime.MinValue,
                Quantity = 0,
                Price = 100.5,
                Note = "",
                MenuItems = new List<MenuItem>
        {
            new MenuItem
            {
                DishID = "M123",
                DishCategoryID = "Testdish",
            }
        }
            };

            // Mô phỏng dịch vụ để mô phỏng một ngoại lệ không xác định trong quá trình tạo đơn hàng
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockOrderService
                .Setup(x => x.CreateOrder(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Mô phỏng lỗi không xác định

            // Act (Thực hiện gọi API)
            var apiResult = _controller.CreateOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi không xác định
        }

        [Test]
        public void ConfirmOrder_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ConfirmOrderVM
            {
                OrderID = "O123",
                IsCancel = false,
                Reason = "Confirmed"
            };

            // Mock the service to return success with no error message
            // Mô phỏng dịch vụ trả về thành công mà không có thông báo lỗi
            _mockOrderService
                .Setup(x => x.ConfirmOrder(It.IsAny<UserToken>(), input))
                .Returns("");  // Không có thông báo lỗi, trường hợp thành công

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
            Assert.AreEqual("OK", apiResult.Object);  // Đảm bảo thông báo kết quả là "OK"
        }

        [Test]
        public void ConfirmOrder_DatabaseError_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ConfirmOrderVM
            {
                OrderID = "O123",
                IsCancel = false,
                Reason = "Confirmed"
            };
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mô phỏng lỗi cơ sở dữ liệu (ví dụ: lỗi khi thực hiện BulkMerge)

            _mockOrderService
                .Setup(x => x.ConfirmOrder(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Mô phỏng lỗi cơ sở dữ liệu

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void ConfirmOrder_InvalidInput_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ConfirmOrderVM
            {
                OrderID = "",  // OrderID không hợp lệ (rỗng)
                IsCancel = false,
                Reason = "Confirmed"
            };

            // Mô phỏng dịch vụ trả về thông báo lỗi cho đầu vào không hợp lệ
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockOrderService
                .Setup(x => x.ConfirmOrder(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Mô phỏng lỗi do dữ liệu đầu vào không hợp lệ

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void ConfirmOrder_GenericError_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ConfirmOrderVM
            {
                OrderID = "O123",
                IsCancel = false,
                Reason = "Confirmed"
            };

            // Mô phỏng dịch vụ để trả về lỗi không xác định
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockOrderService
                .Setup(x => x.ConfirmOrder(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Mô phỏng lỗi không xác định

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmOrder(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi không xác định
        }

        [Test]
        public void AssignDriver_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new AssignDriverVM
            {
                OrderID = "O123",
                DriverID = "D456"
            };

            // Mô phỏng hành vi của OrderService - trả về kết quả thành công (chuỗi rỗng)
            _mockOrderService
                .Setup(x => x.AssignDriver(It.IsAny<UserToken>(), input))
                .Returns("");  // Trả về chuỗi rỗng, không có lỗi

            // Act (Thực hiện gọi API)
            var apiResult = _controller.AssignDriver(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
        }

        [Test]
        public void AssignDriver_Failure_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new AssignDriverVM
            {
                OrderID = "O123",
                DriverID = "D456"
            };

            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mô phỏng hành vi của OrderService - trả về lỗi
            _mockOrderService
                .Setup(x => x.AssignDriver(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Trả về thông báo lỗi

            // Act (Thực hiện gọi API)
            var apiResult = _controller.AssignDriver(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void ConfirmCooking_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            string orderID = "O123";  // ID đơn hàng giả lập

            // Mô phỏng hành vi của OrderService - trả về kết quả thành công (chuỗi rỗng)
            _mockOrderService
                .Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), orderID, OrderStatus.Cooking))
                .Returns("");  // Không có lỗi, trả về chuỗi rỗng

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmCooking(orderID);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
        }

        [Test]
        public void ConfirmCooking_Failure_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            string orderID = "O123";  // ID đơn hàng giả lập
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mô phỏng hành vi của OrderService - trả về lỗi
            _mockOrderService
                .Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), orderID, OrderStatus.Cooking))
                .Returns(errorMessage);  // Trả về thông báo lỗi

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmCooking(orderID);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void ConfirmDelivering_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            string orderID = "O123";  // ID đơn hàng giả lập

            // Mô phỏng hành vi của OrderService - trả về kết quả thành công (chuỗi rỗng)
            _mockOrderService
                .Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), orderID, OrderStatus.Delivering))
                .Returns("");  // Không có lỗi, trả về chuỗi rỗng

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmDelivering(orderID);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
        }

        [Test]
        public void ConfirmDelivering_Failure_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            string orderID = "O123";  // ID đơn hàng giả lập
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mô phỏng hành vi của OrderService - trả về lỗi
            _mockOrderService
                .Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), orderID, OrderStatus.Delivering))
                .Returns(errorMessage);  // Trả về thông báo lỗi

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmDelivering(orderID);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi khớp với thông báo lỗi mô phỏng
        }

        [Test]
        public void ChangeStatus_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ChangeOrderStatusVM
            {
                orderID = "O123",
                Status = 1  // Trạng thái mới, ví dụ: Confirm
            };

            // Mô phỏng OrderService.ChangeStatus trả về kết quả thành công (không có lỗi)
            _mockOrderService.Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), input.orderID, input.Status))
                .Returns("");  // Không có lỗi khi thay đổi trạng thái

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ChangeStatus(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
        }

        [Test]
        public void ChangeStatus_Fail_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ChangeOrderStatusVM
            {
                orderID = "O123",
                Status = 1  // Trạng thái mới, ví dụ: Confirm
            };
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mô phỏng OrderService.ChangeStatus trả về thông báo lỗi
            _mockOrderService.Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), input.orderID, input.Status))
                .Returns(errorMessage);  // Trả về thông báo lỗi

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ChangeStatus(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi đúng
        }

        [Test]
        public void ChangeStatus_Fail_DbError_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ChangeOrderStatusVM
            {
                orderID = "O123",
                Status = 1  // Trạng thái mới, ví dụ: Confirm
            };

            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mô phỏng OrderService.ChangeStatus trả về thông báo lỗi
            _mockOrderService.Setup(x => x.ChangeStatus(It.IsAny<UserToken>(), input.orderID, input.Status))
                .Returns(errorMessage);  // Không có lỗi trong dịch vụ, chỉ lỗi ở cơ sở dữ liệu

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ChangeStatus(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi đúng
        }

        [Test]
        public void ConfirmComplele_Success_ReturnsOkResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ConfirmCompleleOrderVM
            {
                OrderID = "O123",  // OrderID hợp lệ
                Notes = "Completed successfully",
                menus = new List<MenuOrderConfVM>
                    {
                        new MenuOrderConfVM
                        {
                            MenuOrderID = "M123",
                            ActualQuantity = 2,
                            TotalPrice = 200
                        }
                    }
            };

            // Mô phỏng service ConfirmComplele trả về kết quả thành công (không có lỗi)
            _mockOrderService.Setup(x => x.ConfirmComplele(It.IsAny<UserToken>(), input, OrderStatus.Delivered))
                             .Returns("");  // Không có lỗi

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmComplele(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Đảm bảo trạng thái kết quả là OK
            Assert.AreEqual("OK", apiResult.Object);  // Đảm bảo thông báo là OK
        }

        [Test]
        public void ConfirmComplele_Fail_ServiceError_ReturnsErrorResult()
        {
            // Arrange (Chuẩn bị dữ liệu)
            var input = new ConfirmCompleleOrderVM
            {
                OrderID = "O123",  // OrderID hợp lệ
                Notes = "Completed with issues",
                menus = new List<MenuOrderConfVM>
                {
                    new MenuOrderConfVM
                    {
                        MenuOrderID = "M123",
                        ActualQuantity = 1,
                        TotalPrice = 100
                    }
                }
            };
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mô phỏng service ConfirmComplele trả về thông báo lỗi
            _mockOrderService.Setup(x => x.ConfirmComplele(It.IsAny<UserToken>(), input, OrderStatus.Delivered))
                             .Returns(errorMessage);

            // Act (Thực hiện gọi API)
            var apiResult = _controller.ConfirmComplele(input);

            // Assert (Kiểm tra kết quả)
            Assert.IsNotNull(apiResult);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Đảm bảo trạng thái kết quả là Error
            Assert.AreEqual(errorMessage, apiResult.Object);  // Đảm bảo thông báo lỗi đúng
        }

        [Test]
        public void CancelOrder_ReturnsOk_WhenOrderCanBeCancelled()
        {
            // Arrange
            var input = new CancelOrderVM
            {
                CustomerID = "123",
                OrderDate = DateTime.Now.AddDays(1), // Future date
                MealCateID = "meal123",
                Notes = "Test cancellation"
            };
            _mockOrderService.Setup(service => service.CancelOrder(It.IsAny<UserToken>(), input)).Returns("");

            // Act
            var result = _controller.CancelOrder(input);

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Đảm bảo trạng thái kết quả là OK
            Assert.AreEqual("OK", result.Object);
        }

        [Test]
        public void CancelOrder_ReturnsError_WhenServiceReturnsFailureMessage()
        {
            // Arrange
            var input = new CancelOrderVM
            {
                CustomerID = "123",
                OrderDate = DateTime.Now.AddDays(1), // Future date
                MealCateID = "meal123",
                Notes = "Test cancellation"
            };
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Simulate a failure from the service layer by returning an error message
            _mockOrderService.Setup(service => service.CancelOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.CancelOrder(input);

            // Assert
            Assert.IsNotNull(result);  // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure status is Error
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message from service is returned
        }

        [Test]
        public void CancelOrder_ReturnsError_WhenCustomerIDIsInvalid()
        {
            // Arrange
            var input = new CancelOrderVM
            {
                CustomerID = "",  // Invalid empty CustomerID
                OrderDate = DateTime.Now.AddDays(1), // Future date
                MealCateID = "meal123",
                Notes = "Test cancellation"
            };
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.
            _mockOrderService.Setup(service => service.CancelOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.CancelOrder(input);

            // Assert
            Assert.IsNotNull(result);  // Ensure result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure status is Error
            Assert.AreEqual(errorMessage, result.Object);  // Ensure proper error message is returned for invalid CustomerID
        }

        [Test]
        public void CheckContainOrder_ReturnsOk_WhenOrdersExist()
        {
            // Arrange
            var inputDate = DateTime.Now.AddDays(1); // Future date
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Mocked user token

            var mockOrderList = new List<OrderListForCustomerVM>
                    {
                        new OrderListForCustomerVM
                        {
                            OrderID = "1",
                            OrderCode = "ORD123",
                            OrderDate = inputDate,
                            TotalPrice = 100.0,
                            Status = 1,
                            MealCateName = "Meal Category 1"
                        }
                    };

            dynamic result = new ExpandoObject();
            result.Total = mockOrderList.Count;
            result.Order = mockOrderList;

            _mockOrderService.Setup(service => service.GetListOrderForCustomer(It.IsAny<UserToken>(), It.IsAny<int>(), It.IsAny<int>(), inputDate, inputDate, It.IsAny<string>(), It.IsAny<int>(), out result))
                             .Returns("");

            // Act
            var response = _controller.CheckContainOrder(inputDate);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure returned object matches the mocked result
        }

        [Test]
        public void CheckContainOrder_ReturnsError_WhenServiceReturnsError()
        {
            // Arrange
            var inputDate = DateTime.Now.AddDays(1); // Future date
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mocking GetListOrderForCustomer to return an error message
            _mockOrderService.Setup(service => service.GetListOrderForCustomer(It.IsAny<UserToken>(), It.IsAny<int>(), It.IsAny<int>(), inputDate, inputDate, It.IsAny<string>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                             .Returns(errorMessage);

            // Act
            var response = _controller.CheckContainOrder(inputDate);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Error, response.Status); // Ensure status is Error
            Assert.AreEqual(errorMessage, response.Object); // Ensure the error message matches
        }

        [Test]
        public void CheckContainOrder_ReturnsOk_WhenNoOrdersFound()
        {
            // Arrange
            var inputDate = DateTime.Now.AddDays(1); // Future date
            dynamic result = new ExpandoObject();
            result.Total = 0;
            result.Order = new List<OrderListForCustomerVM>(); // No orders found

            _mockOrderService.Setup(service => service.GetListOrderForCustomer(It.IsAny<UserToken>(), It.IsAny<int>(), It.IsAny<int>(), inputDate, inputDate, It.IsAny<string>(), It.IsAny<int>(), out result))
                             .Returns("");

            // Act
            var response = _controller.CheckContainOrder(inputDate);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure the response has no orders and status OK
        }

        [Test]
        public void GetListOrderForCustomer_ReturnsOk_WhenOrdersExist()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10); // 10 days ago
            var inputDateEnd = DateTime.Now; // Current date
            var pageSize = 10;
            var currentPage = 1;
            var status = 1; // Active status

            var mockOrderList = new List<OrderListForCustomerVM>
                    {
                        new OrderListForCustomerVM
                        {
                            OrderID = "1",
                            OrderCode = "ORD123",
                            OrderDate = DateTime.Now,
                            TotalPrice = 100.0,
                            Status = status,
                            MealCateName = "Meal Category 1"
                        }
                    };

            dynamic result = new ExpandoObject();
            result.Total = mockOrderList.Count;
            result.Order = mockOrderList;

            _mockOrderService.Setup(service => service.GetListOrderForCustomer(It.IsAny<UserToken>(), pageSize, currentPage, inputDateStart, inputDateEnd, It.IsAny<string>(), status, out result))
                             .Returns("");

            // Act
            var response = _controller.GetListOrderForCustomer(pageSize, currentPage, inputDateStart, inputDateEnd, It.IsAny<string>(), status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure returned object matches the mocked result
        }

        [Test]
        public void GetListOrderForCustomer_ReturnsError_WhenServiceReturnsError()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10); // 10 days ago
            var inputDateEnd = DateTime.Now; // Current date
            var pageSize = 10;
            var currentPage = 1;
            var status = 1; // Active status
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mocking GetListOrderForCustomer to return an error message
            _mockOrderService.Setup(service => service.GetListOrderForCustomer(It.IsAny<UserToken>(), pageSize, currentPage, inputDateStart, inputDateEnd, It.IsAny<string>(), status, out It.Ref<dynamic>.IsAny))
                             .Returns(errorMessage);

            // Act
            var response = _controller.GetListOrderForCustomer(pageSize, currentPage, inputDateStart, inputDateEnd, It.IsAny<string>(), status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Error, response.Status); // Ensure status is Error
            Assert.AreEqual(errorMessage, response.Object); // Ensure the error message matches
        }

        [Test]
        public void GetListOrderForCustomer_ReturnsOk_WhenNoOrdersFound()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10); // 10 days ago
            var inputDateEnd = DateTime.Now; // Current date
            var pageSize = 10;
            var currentPage = 1;
            var status = 1; // Active status

            dynamic result = new ExpandoObject();
            result.Total = 0;
            result.Order = new List<OrderListForCustomerVM>(); // No orders found

            _mockOrderService.Setup(service => service.GetListOrderForCustomer(It.IsAny<UserToken>(), pageSize, currentPage, inputDateStart, inputDateEnd, It.IsAny<string>(), status, out result))
                             .Returns("");

            // Act
            var response = _controller.GetListOrderForCustomer(pageSize, currentPage, inputDateStart, inputDateEnd, It.IsAny<string>(), status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure the response has no orders and status OK
        }

        [Test]
        public void GetListOrderForManage_ReturnsOk_WhenOrdersExist()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10); // 10 days ago
            var inputDateEnd = DateTime.Now; // Current date
            var pageSize = 10;
            var currentPage = 1;
            var status = 1; // Active status
            var customerID = "customer123";
            int type = 0;

            var mockOrderList = new List<OrderListForManage>
                    {
                        new OrderListForManage
                        {
                            OrderID = "1",
                            OrderCode = "ORD123",
                            OrderDate = DateTime.Now,
                            TotalPrice = 100.0,
                            Status = status,
                            MealCateName = "Meal Category 1",
                            CompanyName = "Company A",
                            CustomerAddress = "Address 1",
                            CustomerEmail = "customer1@example.com",
                            CustomerPhoneNumber = "1234567890"
                        }
                    };

            dynamic result = new ExpandoObject();
            result.Total = mockOrderList.Count;
            result.Order = mockOrderList;

            _mockOrderService.Setup(service => service.GetListOrderForManage(It.IsAny<UserToken>(), customerID, null, null, null, pageSize, currentPage, type, inputDateStart, inputDateEnd, status, out result))
                             .Returns("");

            // Act
            var response = _controller.GetListOrderForManage(customerID, null, null, null, pageSize, currentPage, type, inputDateStart, inputDateEnd, status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure returned object matches the mocked result
        }


        [Test]
        public void GetListOrderForManage_ReturnsOk_WhenNoOrdersFound()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10); // 10 days ago
            var inputDateEnd = DateTime.Now; // Current date
            var pageSize = 10;
            var currentPage = 1;
            var status = 1; // Active status
            var customerID = "customer123";
            var type = 0;

            dynamic result = new ExpandoObject();
            result.Total = 0;
            result.Order = new List<OrderListForManage>(); // No orders found

            _mockOrderService.Setup(service => service.GetListOrderForManage(It.IsAny<UserToken>(), customerID, null, null, null, pageSize, currentPage, type, inputDateStart, inputDateEnd, status, out result))
                             .Returns("");

            // Act
            var response = _controller.GetListOrderForManage(customerID, null, null, null, pageSize, currentPage, 0, inputDateStart, inputDateEnd, status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure the response has no orders and status OK
        }

        [Test]
        public void GetListOrderForManage_ReturnsError_WhenServiceReturnsError()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10); // 10 days ago
            var inputDateEnd = DateTime.Now; // Current date
            var pageSize = 10;
            var currentPage = 1;
            var status = 1; // Active status
            var customerID = "customer123";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mocking service to return an error message
            _mockOrderService.Setup(service => service.GetListOrderForManage(It.IsAny<UserToken>(), customerID, null, null, null, pageSize, currentPage, 0, inputDateStart, inputDateEnd, status, out It.Ref<dynamic>.IsAny))
                             .Returns(errorMessage);

            // Act
            var response = _controller.GetListOrderForManage(customerID, null, null, null, pageSize, currentPage, 0, inputDateStart, inputDateEnd, status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Error, response.Status); // Ensure status is Error
            Assert.AreEqual(errorMessage, response.Object); // Ensure error message matches
        }

        [Test]
        public void GetListOrderForManage_ReturnsOrdersFilteredByHeadChefID_WhenRoleIsHeadChef()
        {
            // Arrange
            var inputDateStart = DateTime.Now.AddDays(-10);
            var inputDateEnd = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;
            var status = 1;
            var headChefID = "headchef123";

            // Mock user role as HeadChef
            var httpContext = new DefaultHttpContext();
            var userToken = new UserToken
            {
                UserID = Guid.NewGuid(),
                RoleType = RoleType.HeadChef // Set role to HeadChef for filtering
            };
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            dynamic result = new ExpandoObject();
            result.Total = 1;
            result.Order = new List<OrderListForManage>
                    {
                        new OrderListForManage
                        {
                            OrderID = "1",
                            OrderCode = "ORD123",
                            OrderDate = DateTime.Now,
                            TotalPrice = 100.0,
                            Status = status,
                            MealCateName = "Meal Category 1",
                            CompanyName = "Company A",
                            CustomerAddress = "Address 1",
                            CustomerEmail = "customer1@example.com",
                            CustomerPhoneNumber = "1234567890"
                        }
                    };

            // Mocking GetListOrderForManage
            _mockOrderService.Setup(service => service.GetListOrderForManage(It.IsAny<UserToken>(), null, headChefID, null, null, pageSize, currentPage, 0, inputDateStart, inputDateEnd, status, out result))
                             .Returns("");

            // Act
            var response = _controller.GetListOrderForManage(null, headChefID, null, null, pageSize, currentPage, 0, inputDateStart, inputDateEnd, status);

            // Assert
            Assert.IsNotNull(response); // Ensure result is not null
            Assert.AreEqual(Result.Ok, response.Status); // Ensure status is OK
            Assert.AreEqual(result, response.Object); // Ensure returned object matches
        }

        [Test]
        public void GetDetailOrder_ReturnsOk_WhenOrderDetailsExist()
        {
            // Arrange
            string orderId = "ORD123";
            var expectedOrderDetail = new OrderDetailVM
            {
                OrderID = orderId,
                OrderDate = DateTime.Now,
                Note = "Test Order Note",
                Status = 1,
                TotalPrice = 100.50,
                MenuOrders = new List<MealOrderVM>
                {
                    new MealOrderVM
                        {
                    MenuOrderID = "MenuOrder001",
                    MealCateName = "Lunch",
                    EstimatedQuantity = 2,
                    ActualQuantity = 2,
                    Price = 50.25,
                    IsDraft = false,
                    MenuID = "Menu001",
                    MenuItems = new List<MenuItemVM>{}


                    }

                    }
            };

            _mockOrderService.Setup(service => service.GetDetailOrder(orderId, out expectedOrderDetail))
                                 .Returns("");  // No error message

            // Act
            var response = _controller.GetDetailOrder(orderId);

            // Assert
            Assert.IsNotNull(response);  // Ensure response is not null
            Assert.AreEqual(Result.Ok, response.Status);  // Ensure the status is OK
            Assert.AreEqual(expectedOrderDetail, response.Object);  // Ensure the order detail is correct
        }

        [Test]
        public void GetDetailOrder_ReturnsError_WhenOrderNotFound()
        {
            // Arrange
            string orderId = "ORD123";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            _mockOrderService.Setup(service => service.GetDetailOrder(orderId, out It.Ref<OrderDetailVM>.IsAny))
                             .Returns(errorMessage);

            // Act
            var response = _controller.GetDetailOrder(orderId);

            // Assert
            Assert.IsNotNull(response);  // Ensure response is not null
            Assert.AreEqual(Result.Error, response.Status);  // Ensure the status is Error
            Assert.AreEqual(errorMessage, response.Object);  // Ensure error message is correct
        }

        [Test]
        public void GetDetailOrder_ReturnsError_WhenServiceFails()
        {
            // Arrange
            string orderId = "ORD123";
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mock that the service layer encounters an error
            _mockOrderService.Setup(service => service.GetDetailOrder(orderId, out It.Ref<OrderDetailVM>.IsAny))
                             .Returns(errorMessage);

            // Act
            var response = _controller.GetDetailOrder(orderId);

            // Assert
            Assert.IsNotNull(response);  // Ensure response is not null
            Assert.AreEqual(Result.Error, response.Status);  // Ensure status is Error
            Assert.AreEqual(errorMessage, response.Object);  // Ensure error message is correct
        }

        [Test]
        public void GetDetailOrder_ReturnsOk_WhenOrderExistsButNoMealsFound()
        {
            // Arrange
            string orderId = "ORD123";
            var expectedOrderDetail = new OrderDetailVM
            {
                OrderID = orderId,
                OrderDate = DateTime.Now,
                Note = "Test Order Note",
                Status = 1,
                TotalPrice = 50.00,
                MenuOrders = new List<MealOrderVM>()  // No meals found
            };

            _mockOrderService.Setup(service => service.GetDetailOrder(orderId, out expectedOrderDetail))
                             .Returns("");  // No error message

            // Act
            var response = _controller.GetDetailOrder(orderId);

            // Assert
            Assert.IsNotNull(response);  // Ensure response is not null
            Assert.AreEqual(Result.Ok, response.Status);  // Ensure the status is OK
            Assert.AreEqual(expectedOrderDetail, response.Object);  // Ensure the order detail is correct
        }

        [Test]
        public void GetDetailOrder_ReturnsError_WhenMealPriceCannotBeFetched()
        {
            // Arrange
            string orderId = "ORD123";
            var expectedOrderDetail = new OrderDetailVM
            {
                OrderID = orderId,
                OrderCode = "ORDER-001",
                OrderDate = DateTime.Now,
                TimeOrder = new TimeSpan(10, 30, 0),
                TimeBegin = new TimeSpan(12, 0, 0),
                TimeEnd = new TimeSpan(13, 0, 0),
                Note = "Test Order Note",
                DeliveryNoteImage = "delivery_image_url",
                Status = 1,
                TotalPrice = 100.50,
                HCName = "Test HC Name",
                HCPhone = "0123456789",
                HCMail = "hc@example.com",
                DriverName = "Test Driver",
                DriverPhone = "0987654321",
                DriverMail = "driver@example.com",
                MenuOrders = new List<MealOrderVM>
        {
            new MealOrderVM
            {
                MenuOrderID = "MenuOrder001",
                MealCateName = "Lunch",
                EstimatedQuantity = 2,
                ActualQuantity = 0, // Indicates no fetched meal prices
                Price = 0.0,       // No price calculated
                IsDraft = false,
                MenuID = "Menu001",
                MenuItems = new List<MenuItemVM>()
            }
        }
            };

            // Mock that fetching meal prices fails
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockOrderService.Setup(service => service.GetDetailOrder(orderId, out expectedOrderDetail))
                             .Returns(errorMessage);

            // Act
            var response = _controller.GetDetailOrder(orderId);

            // Assert
            Assert.IsNotNull(response);  // Ensure response is not null
            Assert.AreEqual(Result.Error, response.Status);  // Ensure status is Error
            Assert.AreEqual(errorMessage, response.Object);  // Ensure error message is correct
        }

        [Test]
        public void UpdateOrder_ShouldReturn_OK_WhenServiceReturnsSuccess()
        {
            // Arrange
            var input = new UpdateOrderVM
            {
                OrderID = "12345",
                Address = "New Address",
                PhoneNumber = "123456789",
                Orderdate = DateTime.Now.AddDays(2), // Đặt thời gian cho phép chỉnh sửa
                Quantity = 5,
                Price = 100,
                Note = "Update order"
            };

            // Giả lập userToken
            var userToken = new UserToken { UserID = Guid.NewGuid() };

            // Giả lập service trả về thành công
            _mockOrderService.Setup(x => x.UpdateOrder(It.IsAny<UserToken>(), input)).Returns(""); // Không có lỗi

            // Act
            var result = _controller.UpdateOrder(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra mã trạng thái là thành công
            Assert.AreEqual("OK", result.Object); // Kiểm tra thông báo là "OK"
        }

        [Test]
        public void UpdateOrder_ShouldReturn_Error_WhenOrderdateIsLessThan24Hours()
        {
            // Arrange
            var input = new UpdateOrderVM
            {
                OrderID = "12345",
                Address = "New Address",
                PhoneNumber = "123456789",
                Orderdate = DateTime.Now.AddHours(1), // Đặt thời gian chỉ 1 giờ sau thời điểm hiện tại (không thể chỉnh sửa)
                Quantity = 5,
                Price = 100,
                Note = "Update order"
            };

            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập service trả về lỗi khi thời gian chỉnh sửa đơn hàng quá ngắn
            _mockOrderService.Setup(x => x.UpdateOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.UpdateOrder(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void UpdateOrder_ShouldReturn_Error_WhenOrderStatusIsNotPending()
        {
            // Arrange
            var input = new UpdateOrderVM
            {
                OrderID = "12345",
                Address = "New Address",
                PhoneNumber = "123456789",
                Orderdate = DateTime.Now.AddDays(2), // Đặt thời gian cho phép chỉnh sửa
                Quantity = 5,
                Price = 100,
                Note = "Update order"
            };

            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập service trả về lỗi khi trạng thái đơn hàng không phải là Pending
            _mockOrderService.Setup(x => x.UpdateOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.UpdateOrder(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void UpdateOrder_ShouldReturn_Error_WhenServiceReturnsError()
        {
            // Arrange
            var input = new UpdateOrderVM
            {
                OrderID = "12345",
                Address = "New Address",
                PhoneNumber = "123456789",
                Orderdate = DateTime.Now.AddDays(2), // Đặt thời gian cho phép chỉnh sửa
                Quantity = 5,
                Price = 100,
                Note = "Update order"
            };

            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập service trả về lỗi khi thực thi
            _mockOrderService.Setup(x => x.UpdateOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.UpdateOrder(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void GetListOrderForHeadChef_ShouldReturn_List_WhenServiceReturnsSuccess()
        {
            // Arrange
            var customerID = "12345";
            var pageSize = 10;
            var currentPage = 1;
            var startDate = DateTime.Now.AddDays(-10);
            var endDate = DateTime.Now;
            var status = 1;

            // Giả lập kết quả trả về từ service
            var orderList = new List<OrderListForHeadChefVM>
    {
        new OrderListForHeadChefVM
        {
            OrderID = "order1",
            OrderCode = "O001",
            CompanyName = "Company 1",
            Address = "Address 1",
            OrderDate = DateTime.Now.AddDays(-1),
            Status = 1,
            Notes = "Order 1 notes",
            IsConfirmMenu = true,
            OrderDetail = new List<OrderDetailForHcVM>
            {
                new OrderDetailForHcVM
                {
                    OrderID = "order1",
                    MealName = "Dish 1",
                    EstimatedQuantity = 5,
                    ActualQuantity = 5,
                    Price = 100,
                    IsDraft = false,
                    Dishes = "Dish1;Dish2"
                }
            }
        }
    };

            dynamic result = new ExpandoObject();
            result.Total = 1;
            result.Order = orderList;

            // Giả lập service trả về kết quả thành công
            _mockOrderService.Setup(x => x.GetListOrderForHeadChef(It.IsAny<UserToken>(), customerID, pageSize, currentPage, startDate, endDate, status, out result)).Returns(""); // Không có lỗi

            // Act
            var resultFromController = _controller.GetListOrderForHeadChef(customerID, pageSize, currentPage, startDate, endDate, status) as Result;

            // Assert
            Assert.IsNotNull(resultFromController); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, resultFromController.Status); // Mã trạng thái là thành công
            Assert.AreEqual(result, resultFromController.Object); // Kiểm tra thông tin trả về chính xác
        }
        [Test]
        public void GetListOrderForHeadChef_ShouldReturn_Error_WhenServiceReturnsError()
        {
            // Arrange
            var customerID = "12345";
            var pageSize = 10;
            var currentPage = 1;
            var startDate = DateTime.Now.AddDays(-10);
            var endDate = DateTime.Now;
            var status = 1;
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập service trả về lỗi
            _mockOrderService.Setup(x => x.GetListOrderForHeadChef(It.IsAny<UserToken>(), customerID, pageSize, currentPage, startDate, endDate, status, out It.Ref<dynamic>.IsAny)).Returns(errorMessage);

            // Act
            var resultFromController = _controller.GetListOrderForHeadChef(customerID, pageSize, currentPage, startDate, endDate, status) as Result;

            // Assert
            Assert.IsNotNull(resultFromController); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, resultFromController.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, resultFromController.Object); // Kiểm tra thông báo lỗi trả về
        }
        [Test]
        public void GetListOrderForHeadChef_ShouldReturn_EmptyList_WhenNoOrdersFound()
        {
            // Arrange
            var customerID = "12345";
            var pageSize = 10;
            var currentPage = 1;
            var startDate = DateTime.Now.AddDays(-10);
            var endDate = DateTime.Now;
            var status = 1;

            dynamic result = new ExpandoObject();
            result.Total = 0;
            result.Order = new List<OrderListForHeadChefVM>(); // Danh sách đơn hàng rỗng

            // Giả lập service trả về danh sách trống
            _mockOrderService.Setup(x => x.GetListOrderForHeadChef(It.IsAny<UserToken>(), customerID, pageSize, currentPage, startDate, endDate, status, out result)).Returns(""); // Không có lỗi

            // Act
            var resultFromController = _controller.GetListOrderForHeadChef(customerID, pageSize, currentPage, startDate, endDate, status) as Result;

            // Assert
            Assert.IsNotNull(resultFromController); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, resultFromController.Status); // Mã trạng thái là thành công
            Assert.AreEqual(result, resultFromController.Object); // Kiểm tra kết quả trả về đúng như mong đợi
        }


    }
}
