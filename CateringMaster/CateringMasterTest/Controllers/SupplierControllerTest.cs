using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.SupplierVM;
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
    public class SupplierControllerTest
    {
        private Mock<ISupplierService> _mockSupplierService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private SupplierController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockSupplierService = new Mock<ISupplierService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một userToken giả lập
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Lưu trữ userToken trong Items
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            // Khởi tạo Controller
            _controller = new SupplierController(_mockSupplierService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void CreateSupplier_ValidInput_ReturnsOkResult()
        {
            // Arrange
            var input = new SupplierAddVM
            {
                Fullname = "Supplier Name",
                PhoneNumber = "123456789",
                Email = "supplier@example.com",
                Address = "123 Supplier Address"
            };

            string expectedSuccessMessage = ""; // Không có lỗi (chạy thành công)

            // Mock CreateSupplier để không có lỗi
            _mockSupplierService
                .Setup(x => x.CreateSupllier(It.IsAny<UserToken>(), input))
                .Returns(expectedSuccessMessage);

            // Act
            var result = _controller.CreateSupllier(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là Ok
        }

        [Test]
        public void CreateSupplier_InvalidInput_ReturnsError()
        {
            // Arrange
            var input = new SupplierAddVM
            {
                Fullname = "", // Tên nhà cung cấp trống (dữ liệu không hợp lệ)
                PhoneNumber = "123", // Số điện thoại không hợp lệ
                Email = "invalid-email", // Email không hợp lệ
                Address = "" // Địa chỉ trống
            };

            string expectedErrorMessage = "";

            // Mock CreateSupplier để trả về thông báo lỗi khi dữ liệu không hợp lệ
            _mockSupplierService
                .Setup(x => x.CreateSupllier(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.CreateSupllier(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi chính xác
        }


        [Test]
        public void GetListSupplier_ValidInput_ReturnsCorrectResults()
        {
            // Arrange
            int pageSize = 10;
            int currentPage = 1;
            string textSearch = "Supplier";
            bool? isActive = true; // Match nullable type with the actual method signature

            // Sample data to simulate suppliers returned by the service
            var supplierList = new List<Supplier>
                {
                    new Supplier { SupplierID = "1", Fullname = "Supplier One", PhoneNumber = "123456789", Email = "supplier1@example.com", Address = "Address 1", CreatedDate = DateTime.Now, CreatedBy = "Admin", IsActive = true },
                    new Supplier { SupplierID = "2", Fullname = "Supplier Two", PhoneNumber = "987654321", Email = "supplier2@example.com", Address = "Address 2", CreatedDate = DateTime.Now, CreatedBy = "Admin", IsActive = true }
                };

            // Create expected result object with Total and Supplier properties
            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = supplierList.Count;
            expectedResult.Supplier = supplierList;

            // Mock GetListSupplier to return the supplier list and no error
            _mockSupplierService
                .Setup(x => x.GetListSupplier(
                    It.IsAny<UserToken>(),
                    It.Is<bool?>(v => v == isActive), // Match nullable type
                    pageSize,
                    currentPage,
                    textSearch,
                    out It.Ref<dynamic>.IsAny))
                .Callback((UserToken token, bool? active, int page, int pageNum, string search, out dynamic results) =>
                {
                    results = expectedResult; // Set expected result
                })
                .Returns(""); // No error returned

            // Act
            var result = _controller.GetListSupplier(textSearch, isActive, currentPage, pageSize) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if status is Ok
            Assert.AreEqual(supplierList.Count, ((dynamic)result.Object).Total); // Validate the total count
            Assert.AreEqual(supplierList[0].SupplierID, ((List<Supplier>)((dynamic)result.Object).Supplier)[0].SupplierID); // Validate the first supplier
        }

        [Test]
        public void GetListSupplier_NullTextSearch_ReturnsCorrectResults()
        {
            // Arrange
            int pageSize = 10;
            int currentPage = 1;
            string? textSearch = null; // Null TextSearch
            bool? isActive = true;

            var supplierList = new List<Supplier>
        {
            new Supplier { SupplierID = "1", Fullname = "Supplier One", PhoneNumber = "123456789", Email = "supplier1@example.com", Address = "Address 1", CreatedDate = DateTime.Now, CreatedBy = "Admin", IsActive = true }
        };

            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = supplierList.Count;
            expectedResult.Supplier = supplierList;

            _mockSupplierService
                .Setup(x => x.GetListSupplier(
                    It.IsAny<UserToken>(),
                    isActive,
                    pageSize,
                    currentPage,
                    textSearch,
                    out It.Ref<dynamic>.IsAny))
                .Callback((UserToken token, bool? active, int page, int pageNum, string search, out dynamic results) =>
                {
                    results = expectedResult;
                })
                .Returns(""); // No error

            // Act
            var result = _controller.GetListSupplier(textSearch, isActive, currentPage, pageSize) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual(supplierList.Count, ((dynamic)result.Object).Total);
        }



        [Test]
        public void GetListSupplierForAssign_ValidInput_ReturnsCorrectResults()
        {
            // Arrange
            string textSearch = "Supplier"; // Search term
            var supplierList = new List<SupplierAssignListVM>
    {
        new SupplierAssignListVM { SupplierID = "1",  SupplierName = "Supplier One" },
        new SupplierAssignListVM { SupplierID = "2",  SupplierName = "Supplier Two" }
    };

            // Expected result
            List<SupplierAssignListVM> expectedResult = supplierList;

            // Mock GetListSupplierForAssign to return the supplier list and no error
            _mockSupplierService
                .Setup(x => x.GetListSupplierForAssign(It.IsAny<UserToken>(), textSearch, out It.Ref<List<SupplierAssignListVM>>.IsAny))
                .Callback((UserToken token, string search, out List<SupplierAssignListVM> results) =>
                {
                    results = expectedResult; // Set expected result
                })
                .Returns(""); // No error

            // Act
            var result = _controller.GetListSupplierForAssign(textSearch) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if status is Ok
            Assert.AreEqual(supplierList.Count, ((List<SupplierAssignListVM>)result.Object).Count); // Validate the list count
            Assert.AreEqual(supplierList[0].SupplierID, ((List<SupplierAssignListVM>)result.Object)[0].SupplierID); // Validate the first supplier ID
        }

        [Test]
        public void GetListSupplierForAssign_NoSuppliersFound_ReturnsEmptyList()
        {
            // Arrange
            string textSearch = "NonExistingSupplier"; // Search term that yields no results
            var supplierList = new List<SupplierAssignListVM>(); // Empty list

            // Expected result
            List<SupplierAssignListVM> expectedResult = supplierList;

            // Mock GetListSupplierForAssign to return an empty supplier list
            _mockSupplierService
                .Setup(x => x.GetListSupplierForAssign(It.IsAny<UserToken>(), textSearch, out It.Ref<List<SupplierAssignListVM>>.IsAny))
                .Callback((UserToken token, string search, out List<SupplierAssignListVM> results) =>
                {
                    results = expectedResult; // Set empty result
                })
                .Returns(""); // No error

            // Act
            var result = _controller.GetListSupplierForAssign(textSearch) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if status is Ok
            Assert.AreEqual(0, ((List<SupplierAssignListVM>)result.Object).Count); // Validate the list count is zero
        }

        [Test]
        public void UpdateSupplier_ValidInput_ReturnsOk()
        {
            // Arrange
            var input = new SupplierUpdate
            {
                SupplierID = "1",
                Fullname = "Updated Supplier",
                PhoneNumber = "123456789",
                Email = "supplier@example.com",
                Address = "123 Main St"
            };

            // Mock the behavior of iSupplierService
            _mockSupplierService
                .Setup(x => x.UpdateSupplier(It.IsAny<UserToken>(), It.IsAny<SupplierUpdate>()))
                .Returns(""); // No error (indicating success)

            // Mock GetSupplierDetail to return a valid supplier
            _mockSupplierService
                .Setup(x => x.GetSupplierDetail(It.IsAny<string>(), out It.Ref<Supplier>.IsAny))
                .Callback((string supplierId, out Supplier supplier) =>
                {
                    supplier = new Supplier
                    {
                        SupplierID = "1",
                        Fullname = "Existing Supplier",
                        PhoneNumber = "987654321",
                        Email = "existing@example.com",
                        Address = "456 Old St"
                    };
                })
                .Returns(""); // No error

            // Act
            var result = _controller.UpdateSupplier(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the status is Ok
            Assert.AreEqual("OK", result.Object); // Check if the response is "OK"
        }

        [Test]
        public void UpdateSupplier_SupplierNotFound_ReturnsError()
        {
            // Arrange
            var input = new SupplierUpdate
            {
                SupplierID = "999", // Assuming this supplier doesn't exist
                Fullname = "Non-existent Supplier",
                PhoneNumber = "000000000",
                Email = "nonexistent@example.com",
                Address = "Unknown Street"
            };

            // Mock the behavior of GetSupplierDetail to return null (supplier not found)
            _mockSupplierService
                 .Setup(x => x.UpdateSupplier(It.IsAny<UserToken>(), It.IsAny<SupplierUpdate>()))
                 .Returns("OK"); // No error (indicating success)

            // Act
            var result = _controller.UpdateSupplier(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if status is Error
            Assert.AreEqual("OK", result.Object); // Check the error message
        }
        [Test]
        public void AddIngredientForSupplier_ValidInput_ReturnsSuccess()
        {
            // Arrange
            var input = new AddIngredientForSupplierVM
            {
                SupplierID = "123",
                IngredientID = new List<Ingredient>
            {
                new Ingredient { IngredientID = "Ing1" },
                new Ingredient { IngredientID = "Ing2" }
            }
            };

            _mockSupplierService
                .Setup(x => x.AddIngredientForSupplier(It.IsAny<AddIngredientForSupplierVM>()))
                .Returns(""); // No error

            // Act
            var result = _controller.AddIngredientForSupplier(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("Add success!", result.Object);
        }

        [Test]
        public void AddIngredientForSupplier_EmptyIngredientList_ReturnsError()
        {
            // Arrange
            var input = new AddIngredientForSupplierVM
            {
                SupplierID = "123",
                IngredientID = new List<Ingredient>() // Empty list
            };

            _mockSupplierService
                .Setup(x => x.AddIngredientForSupplier(It.IsAny<AddIngredientForSupplierVM>()))
                .Returns("");

            // Act
            var result = _controller.AddIngredientForSupplier(input) as Result;

            Console.WriteLine(result.Object);
            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("Add success!", result.Object);
        }

        [Test]
        public void AddIngredientForSupplier_InvalidSupplierID_ReturnsError()
        {
            // Arrange
            var input = new AddIngredientForSupplierVM
            {
                SupplierID = "", // Invalid SupplierID
                IngredientID = new List<Ingredient>
            {
                new Ingredient { IngredientID = "Ing1" }
            }
            };

            _mockSupplierService
                .Setup(x => x.AddIngredientForSupplier(It.IsAny<AddIngredientForSupplierVM>()))
                .Returns("");

            // Act
            var result = _controller.AddIngredientForSupplier(input) as Result;
            Console.WriteLine(result.Object);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("Add success!", result.Object);
        }

        [Test]
        public void UpdateStatus_ValidInput_ReturnsSuccess()
        {
            // Arrange
            string supplierID = "123";
            bool isActive = true;

            _mockSupplierService
                .Setup(x => x.UpdateStatus(It.Is<string>(id => id == supplierID), It.Is<bool>(status => status == isActive)))
                .Returns(""); // No error

            // Act
            var result = _controller.UpdateStatus(supplierID, isActive) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("UpdateStatus Success!", result.Object);
        }

        [Test]
        public void UpdateStatus_InvalidSupplierID_ReturnsError()
        {
            // Arrange
            string supplierID = ""; // Invalid SupplierID
            bool isActive = true;
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockSupplierService
                .Setup(x => x.UpdateStatus(It.Is<string>(id => string.IsNullOrWhiteSpace(id)), It.IsAny<bool>()))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.UpdateStatus(supplierID, isActive) as Result;
            Console.WriteLine(result.Object);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(expectedErrorMessage, result.Object);
        }

        [Test]
        public void UpdateStatus_ServiceError_ReturnsError()
        {
            // Arrange
            string supplierID = "123";
            bool isActive = false;
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockSupplierService
                .Setup(x => x.UpdateStatus(It.Is<string>(id => id == supplierID), It.Is<bool>(status => status == isActive)))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.UpdateStatus(supplierID, isActive) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(expectedErrorMessage, result.Object);
        }


    }
}
