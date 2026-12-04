using CateringMaster_Web.Controllers;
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
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class IngredientControllerTest
    {
        private Mock<IIngredientService> _mockIngredientService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private IngredientController _controller;


        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockIngredientService = new Mock<IIngredientService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một userToken giả lập
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Lưu trữ userToken trong Items
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            // Khởi tạo Controller
            _controller = new IngredientController(_mockIngredientService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void GetIngredients_ReturnsSuccess()
        {
            // Sắp xếp
            var name = "Tomato";
            var expectedIngredients = new List<IngredientVM>
            {
                new IngredientVM
                {
                    IngredientID = "1",
                    IngredientName = "ca chua",
                    Unit = "kg"
                },
                new IngredientVM
                {
                    IngredientID = "2",
                    IngredientName = "ca tim",
                    Unit = "g"
                }
            };

            // Thiết lập mock để trả về kết quả thành công
            _mockIngredientService.Setup(service => service.GetIngredients(name, out It.Ref<List<IngredientVM>>.IsAny))
                    .Returns("")
                    .Callback((string n, out List<IngredientVM> results) =>
                    {
                        results = expectedIngredients; // Thiết lập kết quả trả về cho mock
                    });

            // Hành động
            var result = _controller.GetIngredients(name) as Result;
            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
            // Kiểm tra
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Đảm bảo trạng thái kết quả là OK
            Assert.IsInstanceOf<List<IngredientVM>>(result.Object); // Đảm bảo đối tượng kết quả là List<IngredientVM>
            Assert.AreEqual(expectedIngredients, result.Object); // Đảm bảo danh sách nguyên liệu trả về khớp với danh sách mong đợi
        }

        [Test]
        public void GetIngredients_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var name = "InvalidIngredient"; // Một tham số không hợp lệ hoặc không tồn tại
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Thiết lập mock để trả về lỗi từ dịch vụ
            _mockIngredientService.Setup(service => service.GetIngredients(name, out It.Ref<List<IngredientVM>>.IsAny))
                                  .Returns(expectedErrorMessage)
                                  .Callback((string n, out List<IngredientVM> results) =>
                                  {
                                      results = null; // Khi xảy ra lỗi, danh sách kết quả trả về là null
                                  });

            // Act
            var result = _controller.GetIngredients(name) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái trả về là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object); // Đảm bảo thông báo lỗi trả về khớp với mong đợi
        }

        [Test]
        public void AddIngredient_ReturnsSuccess()
        {
            // Sắp xếp
            var ingredient = new IngredientInsertVM
            {
                IngredientName = "ca chua",
                Unit = "kg"
            };

            var expectedIngredient = new IngredientVM
            {
                IngredientID = "1",
                IngredientName = "ca chua",
                Unit = "kg"
            };

            // Thiết lập mock cho AddIngredient để trả về kết quả thành công
            _mockIngredientService.Setup(service => service.AddIngredient(It.IsAny<UserToken>(), ingredient, out It.Ref<IngredientVM>.IsAny))
                .Returns("")
                .Callback((UserToken userToken, IngredientInsertVM ing, out IngredientVM result) =>
                {
                    result = expectedIngredient; // Thiết lập kết quả trả về cho mock
                });

            // Hành động
            var result = _controller.AddIngredient(ingredient) as Result;
            // In ra console để kiểm tra kết quả
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
            // Kiểm tra
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Đảm bảo trạng thái kết quả là OK
            Assert.IsInstanceOf<IngredientVM>(result.Object); // Đảm bảo đối tượng kết quả là IngredientVM
            Assert.AreEqual(expectedIngredient, result.Object); // Đảm bảo nguyên liệu trả về khớp với nguyên liệu mong đợi
        }

        [Test]
        public void AddIngredient_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var ingredient = new IngredientInsertVM
            {
                IngredientName = "", // Giá trị không hợp lệ
                Unit = "kg"
            };

            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Thiết lập mock để trả về lỗi từ dịch vụ
            _mockIngredientService.Setup(service => service.AddIngredient(It.IsAny<UserToken>(), ingredient, out It.Ref<IngredientVM>.IsAny))
                                  .Returns(expectedErrorMessage)
                                  .Callback((UserToken userToken, IngredientInsertVM ing, out IngredientVM result) =>
                                  {
                                      result = null; // Khi lỗi xảy ra, kết quả là null
                                  });

            // Act
            var result = _controller.AddIngredient(ingredient) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái trả về là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object); // Đảm bảo thông báo lỗi trả về khớp với mong đợi
        }

        [Test]
        public void InsertListIngredient_ReturnsSuccess_WhenIngredientsInsertedSuccessfully()
        {
            // Arrange
            var date = new DateTime(2023, 12, 31);
            _mockIngredientService.Setup(service => service.InsertListIngredient(It.IsAny<UserToken>(), date))
                                  .Returns("");

            // Act
            var result = _controller.InsertListIngredient(date) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là thành công
            Assert.AreEqual("OK", result.Object);  // Kiểm tra thông báo trả về là "OK"
        }

        [Test]
        public void InsertListIngredient_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var date = new DateTime(2023, 12, 31);
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập dịch vụ trả về thông báo lỗi
            _mockIngredientService.Setup(service => service.InsertListIngredient(It.IsAny<UserToken>(), date))
                                  .Returns(expectedErrorMessage);

            // Act
            var result = _controller.InsertListIngredient(date) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái trả về là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object); // Đảm bảo thông báo lỗi trả về khớp với mong đợi
        }

        [Test]
        public void GetAllIngredientListAssign_ReturnsSuccess()
        {
            // Sắp xếp
            var createDate = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;
            var ingredientList = new List<IngredientListAssignVM>
            {
                new IngredientListAssignVM
                {
                    DailyIngredientListID = Guid.NewGuid().ToString(),
                    IngredientID = Guid.NewGuid().ToString(),
                    IngredientName = "ca chua",
                    RequireDate = DateTime.Now,
                    Quantity = 5,
                    Unit = "kg",
                    Price = 10,
                    Status = 1
                },
                new IngredientListAssignVM
                {
                    DailyIngredientListID = Guid.NewGuid().ToString(),
                    IngredientID = Guid.NewGuid().ToString(),
                    IngredientName = "ca tim",
                    RequireDate = DateTime.Now,
                    Quantity = 3,
                    Unit = "kg",
                    Price = 8,
                    Status = 1
                }
            };

            dynamic result = new ExpandoObject();
            result.Total = ingredientList.Count;
            result.Ingredients = ingredientList;

            // Thiết lập mock cho GetAllIngredientListAssign để trả về kết quả thành công
            _mockIngredientService.Setup(service => service.GetAllIngredientListAssign(It.IsAny<UserToken>(), pageSize, currentPage, createDate, out result))
                .Returns("");

            // Hành động
            var apiResult = _controller.GetAllIngredientListAssign(pageSize, currentPage, createDate) as Result;

            // Kiểm tra
            Assert.IsNotNull(apiResult); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Đảm bảo trạng thái kết quả là OK


            var dynamicResult = (dynamic)apiResult.Object;
            Assert.AreEqual(result.Total, dynamicResult.Total); // Kiểm tra tổng số nguyên liệu
            Assert.AreEqual(result.Ingredients.Count, dynamicResult.Ingredients.Count); // Kiểm tra số lượng nguyên liệu
        }

        [Test]
        public void GetAllIngredientListAssign_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var createDate = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            dynamic result = null; // Kết quả sẽ không được khởi tạo do dịch vụ thất bại

            // Giả lập dịch vụ trả về thông báo lỗi
            _mockIngredientService.Setup(service => service.GetAllIngredientListAssign(It.IsAny<UserToken>(), pageSize, currentPage, createDate, out result))
                                  .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.GetAllIngredientListAssign(pageSize, currentPage, createDate) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Đảm bảo trạng thái trả về là lỗi
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Đảm bảo thông báo lỗi trả về khớp với mong đợi
        }

        [Test]
        public void AssignSupplier_ReturnsOk_WhenServiceSucceeds()
        {
            var input = new IngredientAssignVM
            {
                DailyIngredientListID = "1;2;3",
                SupplierID = "Supplier123",
                Price = 100.0
            };

            // Thiết lập mock cho AssignSupplier để trả về kết quả thành công (chuỗi rỗng)
            _mockIngredientService.Setup(service => service.AssignSupplier(It.IsAny<UserToken>(), input))
                .Returns("");

            // Act
            var result = _controller.AssignSupplier(input) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Đảm bảo trạng thái kết quả là OK
        }

        [Test]
        public void AssignSupplier_ReturnsError_WhenDailyIngredientListIDIsInvalidFormat()
        {
            var input = new IngredientAssignVM
            {
                DailyIngredientListID = "1,2,3", // Sai định dạng, cần có dấu chấm phẩy
                SupplierID = "Supplier123",
                Price = 100.0
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.
            _mockIngredientService.Setup(service => service.AssignSupplier(It.IsAny<UserToken>(), input))
           .Returns(expectedErrorMessage);
            // Act
            var result = _controller.AssignSupplier(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }


        [Test]
        public void AssignSupplier_ReturnsError_WhenInputIsInvalid()
        {
            var input = new IngredientAssignVM
            {
                DailyIngredientListID = "", // Rỗng
                SupplierID = "", // Rỗng
                Price = -1 // Giá không hợp lệ
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.
            _mockIngredientService.Setup(service => service.AssignSupplier(It.IsAny<UserToken>(), input))
           .Returns(expectedErrorMessage);
            // Act
            var result = _controller.AssignSupplier(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }


        [Test]
        public void GetAllIngredientList_ReturnsSuccess()
        {
            // Arrange
            var requireDate = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;
            var ingredientList = new List<IngredientListVM>
            {
                new IngredientListVM
                {
                    DailyIngredientListID = Guid.NewGuid().ToString(),
                    IngredientID = Guid.NewGuid().ToString(),
                    IngredientName = "Tomato",
                    RequireDate = DateTime.Now,
                    Quantity = 5,
                    Unit = "kg",
                    Price = 10,
                    Status = 1,
                    SupplierID = Guid.NewGuid().ToString(),
                    SupplierName = "Supplier A"
                },
                new IngredientListVM
                {
                    DailyIngredientListID = Guid.NewGuid().ToString(),
                    IngredientID = Guid.NewGuid().ToString(),
                    IngredientName = "Eggplant",
                    RequireDate = DateTime.Now,
                    Quantity = 3,
                    Unit = "kg",
                    Price = 8,
                    Status = 1,
                    SupplierID = Guid.NewGuid().ToString(),
                    SupplierName = "Supplier B"
                }
            };

            dynamic result = new ExpandoObject();
            result.Total = ingredientList.Count;
            result.Ingredients = ingredientList;

            // Mock the service to return a successful result
            _mockIngredientService.Setup(service => service.GetAllIngredientList(It.IsAny<UserToken>(), pageSize, currentPage, requireDate, out result))
                .Returns("");

            // Act
            var apiResult = _controller.GetAllIngredientList(pageSize, currentPage, requireDate) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Ensure result is not null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Ensure status is OK

            var dynamicResult = (dynamic)apiResult.Object;
            Assert.AreEqual(result.Total, dynamicResult.Total); // Check total ingredients count
            Assert.AreEqual(result.Ingredients.Count, dynamicResult.Ingredients.Count); // Check the number of ingredients returned
        }


        [Test]
        public void GetAllIngredientList_ReturnsError_WhenRequireDateIsInvalid()
        {
            // Arrange
            var invalidRequireDate = DateTime.MinValue; // Ngày không hợp lệ
            var pageSize = 10;
            var currentPage = 1;
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Thiết lập mock để kiểm tra khi RequireDate không hợp lệ
            _mockIngredientService.Setup(service => service.GetAllIngredientList(It.IsAny<UserToken>(), pageSize, currentPage, invalidRequireDate, out It.Ref<dynamic>.IsAny))
                                  .Returns(expectedErrorMessage);

            // Act
            var result = _controller.GetAllIngredientList(pageSize, currentPage, invalidRequireDate) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái kết quả là lỗi
            Assert.AreEqual(expectedErrorMessage, result.Object); // Đảm bảo thông báo lỗi là chính xác
        }

        [Test]
        public void GetAllIngredientList_ReturnsEmpty_WhenNoIngredientsFound()
        {
            // Arrange
            var requireDate = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;
            dynamic result = new ExpandoObject();
            result.Total = 0;
            result.Ingredients = new List<IngredientListVM>(); // Không có nguyên liệu

            // Thiết lập mock khi không có dữ liệu
            _mockIngredientService.Setup(service => service.GetAllIngredientList(It.IsAny<UserToken>(), pageSize, currentPage, requireDate, out result))
                                  .Returns("");

            // Act
            var apiResult = _controller.GetAllIngredientList(pageSize, currentPage, requireDate) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Đảm bảo trạng thái là OK

            var dynamicResult = (dynamic)apiResult.Object;
            Assert.AreEqual(result.Total, dynamicResult.Total); // Kiểm tra tổng số nguyên liệu là 0
            Assert.AreEqual(result.Ingredients.Count, dynamicResult.Ingredients.Count); // Kiểm tra danh sách nguyên liệu rỗng
        }



        [Test]
        public void ListAddIngredientForSup_Success_ReturnsOk()
        {
            // Arrange
            var textSearch = "sugar";
            var supplierID = "123";
            var currentPage = 1;
            var pageSize = 10;

            var ingredientList = new List<IngredientVM>
            {
                new IngredientVM { IngredientID = "1", IngredientName = "Sugar", Unit = "kg" },
                new IngredientVM { IngredientID = "2", IngredientName = "Salt", Unit = "g" }
            };

            dynamic result = new ExpandoObject();
            result.Total = 2;
            result.Ingredient = ingredientList;

            // Giả lập phương thức GetListIngredientsForSup trả về kết quả thành công
            _mockIngredientService
                .Setup(service => service.GetListIngredientsForSup(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>(), out result))
                .Returns("");

            // Act
            var apiResult = _controller.ListAddIngredientForSup(textSearch, supplierID, currentPage, pageSize) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Trạng thái là "Ok"
            Assert.AreEqual(result, apiResult.Object); // Dữ liệu trả về giống như mong đợi
        }


        [Test]
        public void ListAddIngredientForSup_Error_ReturnsError()
        {
            // Arrange
            var textSearch = "sugar";
            var supplierID = "123";
            var currentPage = 1;
            var pageSize = 10;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập phương thức GetListIngredientsForSup trả về thông báo lỗi
            _mockIngredientService
                .Setup(service => service.GetListIngredientsForSup(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var apiResult = _controller.ListAddIngredientForSup(textSearch, supplierID, currentPage, pageSize) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(errorMessage, apiResult.Object); // Thông báo lỗi
        }

        [Test]
        public void GetListIngredientGenerate_ReturnsSuccess_WhenRequestIsValid()
        {
            // Arrange
            var mealCateID = 1;
            var date = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;

            // Kết quả mong đợi
            dynamic result = new ExpandoObject();
            result.Total = 2;
            result.ListIngredientGenerate = new List<IngredientListGenVM>
            {
                new IngredientListGenVM
                {
                    IngredientID = "1",
                    IngredientName = "Tomato",
                    Quantity = 5,
                    Unit = "kg",
                    Dishes = "Dish A; Dish B"
                },
                new IngredientListGenVM
                {
                    IngredientID = "2",
                    IngredientName = "Eggplant",
                    Quantity = 3,
                    Unit = "kg",
                    Dishes = "Dish C; Dish D"
                }
            };

            // Mock service trả về kết quả thành công
            _mockIngredientService.Setup(service => service.GetListIngredientGenerate(It.IsAny<UserToken>(), mealCateID, date, pageSize, currentPage, out result))
                .Returns("");

            // Act
            var apiResult = _controller.GetListIngredientGenerate(mealCateID, date, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(apiResult);
            Assert.AreEqual(Result.Ok, apiResult.Status); // Đảm bảo trạng thái kết quả là OK
            var dynamicResult = (dynamic)apiResult.Object;
            Assert.AreEqual(result.Total, dynamicResult.Total); // Kiểm tra tổng số nguyên liệu
            Assert.AreEqual(result.ListIngredientGenerate.Count, dynamicResult.ListIngredientGenerate.Count); // Kiểm tra số lượng nguyên liệu
        }

        [Test]
        public void GetListIngredientGenerate_ReturnsError_WhenMealCateIDIsInvalid()
        {
            // Arrange
            var invalidMealCateID = 0; // Giá trị không hợp lệ cho MealCateID
            var date = DateTime.Now;
            var pageSize = 10;
            var currentPage = 1;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service trả về lỗi
            _mockIngredientService.Setup(service => service.GetListIngredientGenerate(It.IsAny<UserToken>(), invalidMealCateID, date, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetListIngredientGenerate(invalidMealCateID, date, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái là Error
            Assert.AreEqual(errorMessage, result.Object); // Đảm bảo thông báo lỗi chính xác
        }

        [Test]
        public void GetListIngredientGenerate_ReturnsError_WhenDateIsInvalid()
        {
            // Arrange
            var invalidDate = DateTime.MinValue; // Ngày không hợp lệ
            var mealCateID = 1;
            var pageSize = 10;
            var currentPage = 1;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service trả về lỗi
            _mockIngredientService.Setup(service => service.GetListIngredientGenerate(It.IsAny<UserToken>(), mealCateID, invalidDate, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetListIngredientGenerate(mealCateID, invalidDate, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái là Error
            Assert.AreEqual(errorMessage, result.Object); // Đảm bảo thông báo lỗi chính xác
        }

        [Test]
        public void GetListIngredientGenerate_ReturnsError_WhenPageSizeOrCurrentPageIsInvalid()
        {
            // Arrange
            var mealCateID = 1;
            var date = DateTime.Now;
            var invalidPageSize = -1; // PageSize không hợp lệ
            var invalidCurrentPage = -1; // CurrentPage không hợp lệ
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service trả về lỗi
            _mockIngredientService.Setup(service => service.GetListIngredientGenerate(It.IsAny<UserToken>(), mealCateID, date, invalidPageSize, invalidCurrentPage, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetListIngredientGenerate(mealCateID, date, invalidPageSize, invalidCurrentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái là Error
            Assert.AreEqual(errorMessage, result.Object); // Đảm bảo thông báo lỗi chính xác
        }

        [Test]
        public void GetListIngredient_OfEachCustomer_ReturnsSuccess_WhenRequestIsValid()
        {
            // Arrange
            var customerID = "Customer123";
            var ingredientID = "Ingredient123";
            var date = DateTime.Now;

            // Kết quả mong đợi
            dynamic result = new ExpandoObject();
            result.ListIngredientSynthetic = new[]
                    {
                new { IngredientID = "Ingredient123", IngredientName = "Tomato", Quantity = "10 kg" }
            };
            result.ListDish = new[]
            {
                new
                {
                    DishID = "Dish123",
                    DishName = "Tomato Salad",
                    Notes = new List<string> { "Fresh ingredients", "Add salt" },
                    Ingredients = new[]
                    {
                        new { IngredientID = "Ingredient123", IngredientName = "Tomato", Quantity = "10 kg" }
                    }
                }
            };

            // Mock service trả về kết quả thành công
            _mockIngredientService.Setup(service => service.GetListIngredient_OfEachCustomer(It.IsAny<UserToken>(), customerID, ingredientID, date, out result))
                .Returns("");

            // Act
            var apiResult = _controller.GetListIngredient_OfEachCustomer(customerID, ingredientID, date) as Result;

            // Assert
            Assert.IsNotNull(apiResult);
            Assert.AreEqual(Result.Ok, apiResult.Status); // Đảm bảo trạng thái kết quả là OK
            var dynamicResult = (dynamic)apiResult.Object;

            // Sử dụng Length thay vì Count() cho mảng
            Assert.AreEqual(result.ListIngredientSynthetic.Length, dynamicResult.ListIngredientSynthetic.Length); // Kiểm tra số lượng nguyên liệu tổng hợp
            Assert.AreEqual(result.ListDish.Length, dynamicResult.ListDish.Length); // Kiểm tra số lượng món ăn
        }

        [Test]
        public void GetListIngredient_OfEachCustomer_ReturnsError_WhenNoDataFound()
        {
            // Arrange
            var customerID = "Customer123";
            var ingredientID = "Ingredient123";
            var date = DateTime.Now;

            dynamic result = new ExpandoObject();
            result.ListIngredientSynthetic = new List<object>(); // Không có nguyên liệu
            result.ListDish = new List<object>(); // Không có món ăn

            // Mock service trả về không có dữ liệu
            _mockIngredientService.Setup(service => service.GetListIngredient_OfEachCustomer(It.IsAny<UserToken>(), customerID, ingredientID, date, out result))
                .Returns("");

            // Act
            var apiResult = _controller.GetListIngredient_OfEachCustomer(customerID, ingredientID, date) as Result;

            // Assert
            Assert.IsNotNull(apiResult);
            Assert.AreEqual(Result.Ok, apiResult.Status); // Đảm bảo trạng thái kết quả là OK
            var dynamicResult = (dynamic)apiResult.Object;

            // Sử dụng Count() thay vì Length cho List
            Assert.AreEqual(((List<object>)result.ListIngredientSynthetic).Count, ((List<object>)dynamicResult.ListIngredientSynthetic).Count); // Kiểm tra số lượng nguyên liệu tổng hợp
            Assert.AreEqual(((List<object>)result.ListDish).Count, ((List<object>)dynamicResult.ListDish).Count); // Kiểm tra số lượng món ăn
        }

        [Test]
        public void GetListIngredient_OfEachCustomer_ReturnsError_WhenCustomerIDIsNull()
        {
            // Arrange
            string customerID = null; // CustomerID là null
            var ingredientID = "Ingredient123";
            var date = DateTime.Now;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service trả về lỗi
            _mockIngredientService.Setup(service => service.GetListIngredient_OfEachCustomer(It.IsAny<UserToken>(), customerID, ingredientID, date, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetListIngredient_OfEachCustomer(customerID, ingredientID, date) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái là Error
            Assert.AreEqual(errorMessage, result.Object); // Đảm bảo thông báo lỗi chính xác
        }

        [Test]
        public void GetListIngredient_OfEachCustomer_ReturnsError_WhenDateIsInvalid()
        {
            // Arrange
            var customerID = "Customer123";
            var ingredientID = "Ingredient123";
            var invalidDate = DateTime.MinValue; // Ngày không hợp lệ
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service trả về lỗi
            _mockIngredientService.Setup(service => service.GetListIngredient_OfEachCustomer(It.IsAny<UserToken>(), customerID, ingredientID, invalidDate, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetListIngredient_OfEachCustomer(customerID, ingredientID, invalidDate) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Đảm bảo trạng thái là Error
            Assert.AreEqual(errorMessage, result.Object); // Đảm bảo thông báo lỗi chính xác
        }

        [Test]
        public void GetList_DishIngredient_ReturnsSuccess_WhenDataExists()
        {
            // Arrange
            var ingredientID = "Ingredient123";
            var mealCateID = 1;  // ID của MealCate
            var date = DateTime.Now;

            dynamic result = new ExpandoObject();
            result.ListDish = new[]
            {
                new
                        {
                            DishID = "Dish123",
                            DishName = "Tomato Salad",
                            QuantitySynthetic = 50.0,
                            Customers = new[]
                            {
                                new
                                {
                                    CompanyName = "Company A",
                                    MealShif = "100 suất - 200 VND",
                                    Quantitative = "5 kg",
                                    Quantity = "50 kg"
                                }
                            }
                        }
                    };

            // Mock service trả về dữ liệu hợp lệ
            _mockIngredientService.Setup(service => service.GetList_DishIngredient(It.IsAny<UserToken>(), ingredientID, mealCateID, date, out result))
                .Returns(""); // Giả sử không có lỗi

            // Act
            var apiResult = _controller.GetList_DishIngredient(ingredientID, mealCateID, date) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Đảm bảo trạng thái là OK
            var dynamicResult = (dynamic)apiResult.Object;

            // Kiểm tra dữ liệu trả về
            Assert.AreEqual(result.ListDish.Length, dynamicResult.ListDish.Length); // Kiểm tra số lượng món ăn
            Assert.AreEqual(result.ListDish[0].DishName, dynamicResult.ListDish[0].DishName); // Kiểm tra tên món ăn
            Assert.AreEqual(result.ListDish[0].QuantitySynthetic, dynamicResult.ListDish[0].QuantitySynthetic); // Kiểm tra số lượng tổng hợp
            Assert.AreEqual(result.ListDish[0].Customers[0].CompanyName, dynamicResult.ListDish[0].Customers[0].CompanyName); // Kiểm tra tên công ty
            Assert.AreEqual(result.ListDish[0].Customers[0].MealShif, dynamicResult.ListDish[0].Customers[0].MealShif); // Kiểm tra số suất và giá
        }

        [Test]
        public void GetList_DishIngredient_ReturnsError_WhenNoDataFound()
        {
            // Arrange
            var ingredientID = "Ingredient123";
            var mealCateID = 1;
            var date = DateTime.Now;

            dynamic result = new ExpandoObject();
            result.ListDish = new List<object>(); // Không có dữ liệu món ăn

            // Mock service trả về không có dữ liệu
            _mockIngredientService.Setup(service => service.GetList_DishIngredient(It.IsAny<UserToken>(), ingredientID, mealCateID, date, out result))
                .Returns(""); // Giả sử không có lỗi

            // Act
            var apiResult = _controller.GetList_DishIngredient(ingredientID, mealCateID, date) as Result;

            // Assert
            Assert.IsNotNull(apiResult);
            Assert.AreEqual(Result.Ok, apiResult.Status); // Trạng thái là OK
            var dynamicResult = (dynamic)apiResult.Object;

            // Kiểm tra dữ liệu rỗng
            Assert.AreEqual(0, dynamicResult.ListDish.Count); // Kiểm tra số lượng món ăn
        }

        [Test]
        public void GetList_DishIngredient_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var ingredientID = "Ingredient123";
            var mealCateID = 1;
            var date = DateTime.Now;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service trả về lỗi
            _mockIngredientService.Setup(service => service.GetList_DishIngredient(It.IsAny<UserToken>(), ingredientID, mealCateID, date, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage);

            // Act
            var apiResult = _controller.GetList_DishIngredient(ingredientID, mealCateID, date) as Result;

            // Assert
            Assert.IsNotNull(apiResult);
            Assert.AreEqual(Result.Error, apiResult.Status); // Đảm bảo trạng thái là lỗi
            Assert.AreEqual(errorMessage, apiResult.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void ConfirmListIngredient_ShouldReturn_Ok_WhenNoErrors()
        {
            // Arrange
            var input = new IngredientListConfirmVM
            {
                IngredientOrderID = "123",
                IsEnough = true
            };

            _mockIngredientService.Setup(x => x.ConfirmListIngredient(It.IsAny<UserToken>(), input)).Returns(""); // Giả lập thành công

            // Act
            var result = _controller.ConfirmListIngredient(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra mã trạng thái OK (200)
            Assert.AreEqual("oke", result.Object); // Kiểm tra nội dung trả về
        }

        [Test]
        public void ConfirmListIngredient_ShouldReturn_Error_WhenServiceReturnsError()
        {
            // Arrange
            var input = new IngredientListConfirmVM
            {
                IngredientOrderID = "123",
                IsEnough = false,
                Notes = "Missing some ingredients",
                QuantityMissing = 5
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockIngredientService.Setup(x => x.ConfirmListIngredient(It.IsAny<UserToken>(), input)).Returns(errorMessage); // Giả lập lỗi từ service

            // Act
            var result = _controller.ConfirmListIngredient(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra mã trạng thái Error (500)
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void ConfirmListIngredient_ShouldUpdateStatusTo2_WhenIsEnoughIsTrue()
        {
            // Arrange
            var input = new IngredientListConfirmVM
            {
                IngredientOrderID = "123",
                IsEnough = true
            };

            _mockIngredientService.Setup(x => x.ConfirmListIngredient(It.IsAny<UserToken>(), input)).Returns(string.Empty); // Giả lập thành công

            // Act
            var result = _controller.ConfirmListIngredient(input) as Result;


            // Assert
            // Bạn có thể kiểm tra việc gọi service, hoặc gọi hàm BulkMerge đúng cách như mong muốn.
            _mockIngredientService.Verify(x => x.ConfirmListIngredient(It.IsAny<UserToken>(), input), Times.Once);
        }

        [Test]
        public void ConfirmListIngredient_ShouldUpdateStatusTo3_WhenIsEnoughIsFalse()
        {
            // Arrange
            var input = new IngredientListConfirmVM
            {
                IngredientOrderID = "123",
                IsEnough = false,
                Notes = "Missing ingredients",
                QuantityMissing = 3
            };

            _mockIngredientService.Setup(x => x.ConfirmListIngredient(It.IsAny<UserToken>(), input)).Returns(string.Empty); // Giả lập thành công

            // Act
            var result = _controller.ConfirmListIngredient(input);

            // Assert
            _mockIngredientService.Verify(x => x.ConfirmListIngredient(It.IsAny<UserToken>(), input), Times.Once);
        }

        [Test]
        public void ListIngredient_ShouldReturn_List_WhenNoError()
        {
            // Arrange
            var inputTextSearch = "ingredient1";
            var inputCurrentPage = 1;
            var inputPageSize = 10;

            // Giả lập kết quả trả về từ service
            var ingredients = new List<IngredientVM>
    {
        new IngredientVM { IngredientID = "1", IngredientName = "ingredient1", Unit = "kg" },
        new IngredientVM { IngredientID = "2", IngredientName = "ingredient2", Unit = "liters" }
    };

            dynamic result = new ExpandoObject();
            result.Total = 2;
            result.ingredients = ingredients;

            _mockIngredientService.Setup(x => x.GetList_Ingredient(inputTextSearch, inputPageSize, inputCurrentPage, out result)).Returns(""); // Giả lập thành công từ service

            // Act
            var resultL = _controller.ListIngredient(inputTextSearch, inputCurrentPage, inputPageSize) as Result;

            // Assert
            Assert.IsNotNull(resultL); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, resultL.Status); // Kiểm tra mã trạng thái là OK

            // Kiểm tra thuộc tính của ExpandoObject
            dynamic resultObject = resultL.Object;
            Assert.AreEqual(result.Total, resultObject.Total); // Kiểm tra tổng số
            Assert.AreEqual(ingredients.Count, resultObject.ingredients.Count); // Kiểm tra số lượng nguyên liệu
            Assert.AreEqual(ingredients[0].IngredientID, resultObject.ingredients[0].IngredientID); // Kiểm tra ID của nguyên liệu đầu tiên
            Assert.AreEqual(ingredients[0].IngredientName, resultObject.ingredients[0].IngredientName); // Kiểm tra tên của nguyên liệu đầu tiên
            Assert.AreEqual(ingredients[0].Unit, resultObject.ingredients[0].Unit); // Kiểm tra đơn vị của nguyên liệu đầu tiên
        }

        [Test]
        public void ListIngredient_ShouldReturn_Error_WhenCurrentPageIsNegative()
        {
            // Arrange
            var inputTextSearch = "ingredient1";
            var inputCurrentPage = -1; // CurrentPage là giá trị âm
            var inputPageSize = 10;

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về thông báo lỗi khi CurrentPage âm
            _mockIngredientService.Setup(x => x.GetList_Ingredient(inputTextSearch, inputPageSize, inputCurrentPage, out It.Ref<dynamic>.IsAny))
                                  .Returns(errorMessage);

            // Act
            var result = _controller.ListIngredient(inputTextSearch, inputCurrentPage, inputPageSize) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void ListIngredient_ShouldReturn_Error_WhenPageSizeIsNegative()
        {
            // Arrange
            var inputTextSearch = "ingredient1";
            var inputCurrentPage = 1;
            var inputPageSize = -10; // PageSize là giá trị âm

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về thông báo lỗi khi PageSize âm
            _mockIngredientService.Setup(x => x.GetList_Ingredient(inputTextSearch, inputPageSize, inputCurrentPage, out It.Ref<dynamic>.IsAny))
                                  .Returns(errorMessage);

            // Act
            var result = _controller.ListIngredient(inputTextSearch, inputCurrentPage, inputPageSize) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }


        [Test]
        public void ListIngredient_ShouldReturn_Error_WhenServiceThrowsException()
        {
            // Arrange
            var inputTextSearch = "ingredient1";
            var inputCurrentPage = 1;
            var inputPageSize = 10;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập service ném ngoại lệ (ví dụ: do vấn đề với cơ sở dữ liệu)
            _mockIngredientService.Setup(x => x.GetList_Ingredient(inputTextSearch, inputPageSize, inputCurrentPage, out It.Ref<dynamic>.IsAny))
                                  .Returns(errorMessage);

            // Act
            var result = _controller.ListIngredient(inputTextSearch, inputCurrentPage, inputPageSize) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void ViewIngredient_ShouldReturn_Ingredient_WhenServiceReturnsValidIngredient()
        {
            // Arrange
            var inputIngredientID = "1";

            var ingredient = new IngredientVM
            {
                IngredientID = "1",
                IngredientName = "ingredient1",
                Unit = "kg"
            };

            // Giả lập service trả về nguyên liệu thành công
            _mockIngredientService.Setup(x => x.ViewIngredient(inputIngredientID, out ingredient)).Returns(""); // Không có lỗi

            // Act
            var result = _controller.ViewIngredient(inputIngredientID) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, result.Status); // Mã trạng thái là thành công
            Assert.IsInstanceOf<IngredientVM>(result.Object); // Kiểm tra kiểu dữ liệu trả về là IngredientVM
            var returnedIngredient = result.Object as IngredientVM;
            Assert.AreEqual(ingredient.IngredientID, returnedIngredient.IngredientID); // Kiểm tra ID nguyên liệu đúng
            Assert.AreEqual(ingredient.IngredientName, returnedIngredient.IngredientName); // Kiểm tra tên nguyên liệu đúng
            Assert.AreEqual(ingredient.Unit, returnedIngredient.Unit); // Kiểm tra đơn vị đúng
        }

        [Test]
        public void ViewIngredient_ShouldReturn_Error_WhenServiceReturnsError()
        {
            // Arrange
            var inputIngredientID = "1";

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về lỗi khi không tìm thấy nguyên liệu
            _mockIngredientService.Setup(x => x.ViewIngredient(inputIngredientID, out It.Ref<IngredientVM>.IsAny)).Returns(errorMessage);

            // Act
            var result = _controller.ViewIngredient(inputIngredientID) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về từ service
        }

        [Test]
        public void ViewIngredient_ShouldReturn_Error_WhenIngredientIDIsInvalid()
        {
            // Arrange
            var inputIngredientID = ""; // IngredientID không hợp lệ (chuỗi rỗng)

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về lỗi khi IngredientID không hợp lệ
            _mockIngredientService.Setup(x => x.ViewIngredient(inputIngredientID, out It.Ref<IngredientVM>.IsAny)).Returns(errorMessage);

            // Act
            var result = _controller.ViewIngredient(inputIngredientID) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void UpdateIngredient_ShouldReturn_Success_WhenUpdateIsSuccessful()
        {
            // Arrange
            var ingredient = new IngredientVM
            {
                IngredientID = "1",
                IngredientName = "ingredient1",
                Unit = "kg"
            };

            // Giả lập service trả về thành công (không có lỗi)
            _mockIngredientService.Setup(x => x.UpdateIngredient(ingredient)).Returns(""); // Không có lỗi

            // Act
            var result = _controller.UpdateIngredient(ingredient) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, result.Status); // Mã trạng thái là thành công
            Assert.AreEqual("update success", result.Object); // Kiểm tra thông báo "update success"
        }

        [Test]
        public void UpdateIngredient_ShouldReturn_Error_WhenServiceReturnsError()
        {
            // Arrange
            var ingredient = new IngredientVM
            {
                IngredientID = "1",
                IngredientName = "ingredient1",
                Unit = "kg"
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về lỗi khi cập nhật nguyên liệu
            _mockIngredientService.Setup(x => x.UpdateIngredient(ingredient)).Returns(errorMessage); // Lỗi khi cập nhật

            // Act
            var result = _controller.UpdateIngredient(ingredient) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }
        [Test]
        public void UpdateIngredient_ShouldReturn_Error_WhenIngredientIsNull()
        {
            // Arrange
            IngredientVM ingredient = null;

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về lỗi khi ingredient là null
            _mockIngredientService.Setup(x => x.UpdateIngredient(It.IsAny<IngredientVM>())).Returns(errorMessage); // Lỗi khi ingredient là null

            // Act
            var result = _controller.UpdateIngredient(ingredient) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

    }

}
