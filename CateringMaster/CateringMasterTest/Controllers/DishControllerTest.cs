using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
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
    public class DishControllerTest
    {
        private Mock<IDishService> _mockDishService;
        private Mock<IIngredientService> _mockIngredientService; // Mock thêm IIngredientService
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private DishController _controller;

        [SetUp]
        public void Setup()
        {
            // Mock tất cả các dependencies của DishController
            _mockDishService = new Mock<IDishService>();
            _mockIngredientService = new Mock<IIngredientService>(); // Mock IIngredientService
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Giả lập HttpContext (Nếu bạn cần sử dụng các thông tin từ HttpContext)
            _mockHttpContextAccessor.Setup(h => h.HttpContext).Returns(Mock.Of<HttpContext>());

            // Khởi tạo controller với các mock objects
            _controller = new DishController(
                _mockDishService.Object,
                _mockIngredientService.Object, // Truyền IIngredientService đã mock vào constructor
                _mockHttpContextAccessor.Object
            );
        }


        [Test]
        public void GetListDishCategory_Success_ReturnsOk()
        {
            var expectedDishCategories = new List<DishCategoryVM>
            {
                new DishCategoryVM { DishCategoryID = "1", DishCategoryName = "Appetizers" },
                new DishCategoryVM { DishCategoryID = "2", DishCategoryName = "Main Course" }
            };
            _mockDishService
                .Setup(service => service.GetListDishCategory(out It.Ref<List<DishCategoryVM>>.IsAny))
                .Callback((out List<DishCategoryVM> dishCategories) =>
                {
                    dishCategories = expectedDishCategories; 
                })
                .Returns(""); 

            var result = _controller.GetListDishCategory() as Result;

            Assert.IsNotNull(result);  
            Assert.AreEqual(Result.Ok, result.Status);  
            Assert.IsNotNull(result.Object);  
            Assert.AreEqual(expectedDishCategories.Count, ((List<DishCategoryVM>)result.Object).Count);  
            Assert.AreEqual(expectedDishCategories, result.Object);  
        }

        [Test]
        public void GetListDishCategory_EmptyList_ReturnsOkWithEmptyData()
        {
            List<DishCategoryVM> emptyDishCategories = new List<DishCategoryVM>();  

            _mockDishService
                .Setup(service => service.GetListDishCategory(out It.Ref<List<DishCategoryVM>>.IsAny))
                .Callback((out List<DishCategoryVM> dishCategories) =>
                {
                    dishCategories = emptyDishCategories;  
                })
                .Returns("");  

            // Act
            var result = _controller.GetListDishCategory() as Result;

            // Assert
            Assert.IsNotNull(result); 
            Assert.AreEqual(Result.Ok, result.Status); 
            Assert.IsNotNull(result.Object);  
            Assert.AreEqual(0, ((List<DishCategoryVM>)result.Object).Count); 
        }

        [Test]
        public void GetListDishCategory_ServiceThrowsError_ReturnsError()
        {
            // Arrange
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mock phương thức GetListDishCategory để giả lập lỗi
            _mockDishService
                .Setup(service => service.GetListDishCategory(out It.Ref<List<DishCategoryVM>>.IsAny))
                .Callback((out List<DishCategoryVM> dishCategories) =>
                {
                    dishCategories = null;  // Dữ liệu không có (null)
                })
                .Returns(expectedErrorMessage);  // Trả về thông báo lỗi từ service

            // Act
            var result = _controller.GetListDishCategory() as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetListIngredient_ValidName_ReturnsOk()
        {
            // Arrange
            var expectedIngredients = new List<IngredientVM>
            {
                new IngredientVM { IngredientID = "1", IngredientName = "Sugar", Unit = "kg" },
                new IngredientVM { IngredientID = "2", IngredientName = "Salt", Unit = "g" }
            };

            // Mock phương thức GetIngredients để trả về một danh sách hợp lệ
            _mockIngredientService
                .Setup(service => service.GetIngredients(It.IsAny<string>(), out It.Ref<List<IngredientVM>>.IsAny))
                .Callback((string name, out List<IngredientVM> ingredients) =>
                {
                    ingredients = expectedIngredients;  // Gán danh sách giả lập vào tham số out
                })
                .Returns("");  // Trả về chuỗi rỗng, không có lỗi

            // Act
            var result = _controller.GetListIngredient("Sugar") as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái là Ok
            Assert.IsNotNull(result.Object);  // Đảm bảo object không null
            Assert.AreEqual(expectedIngredients.Count, ((List<IngredientVM>)result.Object).Count);  // Kiểm tra số lượng thành phần đúng
            Assert.AreEqual(expectedIngredients, result.Object);  // Kiểm tra dữ liệu trả về đúng như kỳ vọng
        }

        [Test]
        public void GetListIngredient_EmptyList_ReturnsOkWithEmptyData()
        {
            // Arrange
            List<IngredientVM> emptyIngredients = new List<IngredientVM>();  // Không có thành phần

            // Mock phương thức GetIngredients để trả về một danh sách rỗng
            _mockIngredientService
                .Setup(service => service.GetIngredients(It.IsAny<string>(), out It.Ref<List<IngredientVM>>.IsAny))
                .Callback((string name, out List<IngredientVM> ingredients) =>
                {
                    ingredients = emptyIngredients;  // Gán danh sách trống vào tham số out
                })
                .Returns("");  // Không có lỗi, trả về chuỗi rỗng

            // Act
            var result = _controller.GetListIngredient("Sugar") as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái là Ok
            Assert.IsNotNull(result.Object);  // Đảm bảo object không null
            Assert.AreEqual(0, ((List<IngredientVM>)result.Object).Count);  // Kiểm tra danh sách trống
        }

        [Test]
        public void GetListIngredient_ServiceError_ReturnsError()
        {
            // Arrange
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Mock phương thức GetIngredients để giả lập lỗi
            _mockIngredientService
                .Setup(service => service.GetIngredients(It.IsAny<string>(), out It.Ref<List<IngredientVM>>.IsAny))
                .Callback((string name, out List<IngredientVM> ingredients) =>
                {
                    ingredients = null;  // Dữ liệu không có (null)
                })
                .Returns(expectedErrorMessage);  // Trả về thông báo lỗi từ service

            // Act
            var result = _controller.GetListIngredient("Sugar") as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddNewDish_ValidInput_ReturnsOk()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() };  // Giả lập UserToken hợp lệ
            var input = new DishAddVM
            {
                DishName = "Spaghetti",
                ImageUrl = "https://example.com/spaghetti.jpg",
                CategoryID = "1",
                DishPrice = 12.99,
                Ingredients = new List<DishItemAddVM>
            {
                new DishItemAddVM { IngredientID = "1", Quantity = 100, Unit = "g" },
                new DishItemAddVM { IngredientID = "2", Quantity = 200, Unit = "g" }
            }
            };

            // Giả lập hành vi AddNewDish của _iDishService
            _mockDishService
                .Setup(service => service.AddNewDish(It.IsAny<UserToken>(), It.IsAny<DishAddVM>()))
                .Returns("");  // Không có lỗi

            // Giả lập HttpContextAccessor với UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.AddNewDish(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái là Ok
            Assert.AreEqual("OK", result.Object);  // Kiểm tra thông điệp trả về
        }

        [Test]
        public void AddNewDish_EmptyDishName_ReturnsError()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() };
            var input = new DishAddVM
            {
                DishName = "",  // Món ăn không có tên
                ImageUrl = "https://example.com/spaghetti.jpg",
                CategoryID = "1",
                DishPrice = 12.99,
                Ingredients = new List<DishItemAddVM>
            {
                new DishItemAddVM { IngredientID = "1", Quantity = 100, Unit = "g" }
            }
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập hành vi AddNewDish của _iDishService
            _mockDishService
                .Setup(service => service.AddNewDish(It.IsAny<UserToken>(), It.IsAny<DishAddVM>()))
                .Returns(expectedErrorMessage);

            // Giả lập HttpContextAccessor với UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor
                .Setup(h => h.HttpContext)
                .Returns(httpContext);

            // Act
            var result = _controller.AddNewDish(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Kiểm tra thông điệp lỗi
        }

        [Test]
        public void GetListDish_Success_ReturnsDishList()
        {
            // Arrange
            string? textSearch = "Spaghetti";
            string? categoryID = "1";
            bool? isActive = true;
            int currentPage = 1;
            int pageSize = 10;

            // Mock dữ liệu trả về từ service
            var dishes = new List<DishListVM>
            {
                new DishListVM
                {
                    DishID = "1",
                    DishName = "Spaghetti",
                    ImageUrl = "https://example.com/spaghetti.jpg",
                    DishCategoryID = 1,
                    IsActive = true,
                    CreatedBy = "admin",
                    CreatorName = "Admin",
                    IngredientName = "Tomato, Pasta"
                }
            };

            dynamic result = new ExpandoObject();
            result.Total = 1;
            result.Dishs = dishes;

            // Giả lập hành vi của service khi gọi phương thức GetListDish
            _mockDishService
                .Setup(s => s.GetListDish(It.IsAny<UserToken>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out result))
                .Returns(""); // Trả về chuỗi rỗng chỉ ra rằng không có lỗi


            // Act
            var response = _controller.GetListDish(textSearch, categoryID, isActive, pageSize, currentPage) as Result;

            // Output cho việc kiểm tra lỗi
            Console.WriteLine(response?.Status);   // Expected: Ok
            Console.WriteLine(response?.Object);   // Expected: Dish list and total count

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, response.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.IsNotNull(response.Object); // Kiểm tra rằng đối tượng trả về không null
            Assert.AreEqual(1, ((dynamic)response.Object).Total); // Kiểm tra tổng số món ăn là 1
            Assert.AreEqual(1, ((List<DishListVM>)((dynamic)response.Object).Dishs).Count); // Kiểm tra số lượng món ăn là 1
        }

        [Test]
        public void GetListDish_InvalidCurrentPage_ReturnsError()
        {
            // Arrange
            string? textSearch = "Spaghetti";
            string? categoryID = "1";
            bool? isActive = true;
            int currentPage = -1; // Trang không hợp lệ (negative)
            int pageSize = 10;

            // Giả lập lỗi khi tham số currentPage không hợp lệ
            dynamic result = new ExpandoObject();
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập hành vi của service khi gặp lỗi
            _mockDishService
                .Setup(s => s.GetListDish(It.IsAny<UserToken>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out result))
                .Returns(expectedErrorMessage); // Trả về thông báo lỗi

            // Act
            var response = _controller.GetListDish(textSearch, categoryID, isActive, pageSize, currentPage) as Result;

            // Output cho việc kiểm tra lỗi
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: Error message

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Error, response.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, response.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetDetailDish_Success_ReturnsDishDetail()
        {
            // Arrange
            string dishID = "1";

            // Mock dữ liệu trả về từ DBM
            var dishDetail = new DishDetailVM
            {
                DishID = "1",
                DishName = "Spaghetti",
                DishCategoryID = 1,
                DishPrice = 12.99,
                ImageUrl = "https://example.com/spaghetti.jpg",
                IsActive = true,
                CreatedBy = "admin",
                CreatedDate = DateTime.Now,
                Ingredients = new List<DishItemVM>
                {
                    new DishItemVM
                    {
                        ID = 1,
                        DishID = "1",
                        IngredientID = "1",
                        IngredientName = "Tomato",
                        Quantity = 100,
                        Unit = "g"
                    },
                    new DishItemVM
                    {
                        ID = 2,
                        DishID = "1",
                        IngredientID = "2",
                        IngredientName = "Pasta",
                        Quantity = 200,
                        Unit = "g"
                    }
                }
            };

            // Mock kết quả trả về từ service
            dynamic result = new ExpandoObject();
            result = dishDetail;

            // Giả lập hành vi của service khi gọi phương thức GetDetailDish
            _mockDishService
                .Setup(s => s.GetDetailDish(It.IsAny<UserToken>(), It.IsAny<string>(), out result))
                .Returns(""); // Trả về chuỗi rỗng chỉ ra rằng không có lỗi

            // Act
            var response = _controller.GetDetailDish(dishID) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Ok
            Console.WriteLine(response?.Object);   // Expected: Dish detail

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, response.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.IsNotNull(response.Object); // Kiểm tra rằng đối tượng trả về không null
            Assert.AreEqual("Spaghetti", ((DishDetailVM)response.Object).DishName); // Kiểm tra tên món ăn
            Assert.AreEqual(2, ((DishDetailVM)response.Object).Ingredients.Count); // Kiểm tra số lượng nguyên liệu
        }

        [Test]
        public void GetDetailDish_DishNotFound_ReturnsError()
        {
            // Arrange
            string dishID = "1";  // Mã món ăn không tồn tại

            // Giả lập kết quả trả về từ service khi không tìm thấy món ăn
            dynamic result = new ExpandoObject();
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập hành vi của service khi món ăn không tồn tại
            _mockDishService
                .Setup(s => s.GetDetailDish(It.IsAny<UserToken>(), It.IsAny<string>(), out result))
                .Returns(expectedErrorMessage); // Trả về thông báo lỗi


            // Act
            var response = _controller.GetDetailDish(dishID) as Result;

            // Output cho việc kiểm tra lỗi
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: Error message

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Error, response.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, response.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateStatusDish_Success_ReturnsOk()
        {
            // Arrange
            string dishID = "1"; // Mã món ăn hợp lệ

            // Giả lập hành vi của service khi cập nhật trạng thái món ăn thành công
            _mockDishService
                .Setup(s => s.UpdateStatusDish(It.IsAny<UserToken>(), It.IsAny<string>()))
                .Returns(""); // Trả về chuỗi rỗng chỉ ra rằng không có lỗi
            // Act
            var response = _controller.UpdateStatusDish(dishID) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Ok
            Console.WriteLine(response?.Object);   // Expected: "OKE"

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, response.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.AreEqual("OKE", response.Object); // Kiểm tra thông báo trả về là "OKE"
        }

        [Test]
        public void UpdateStatusDish_ServiceError_ReturnsError()
        {
            // Arrange
            string dishID = "1";  // Mã món ăn hợp lệ

            // Giả lập lỗi khi gọi service (ví dụ lỗi từ cơ sở dữ liệu)
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập hành vi của service khi gặp lỗi
            _mockDishService
                .Setup(s => s.UpdateStatusDish(It.IsAny<UserToken>(), It.IsAny<string>()))
                .Returns(expectedErrorMessage); // Trả về thông báo lỗi

            // Act
            var response = _controller.UpdateStatusDish(dishID) as Result;

            // Output cho việc kiểm tra lỗi
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: Error message

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Error, response.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, response.Object); // Kiểm tra thông báo lỗi trả về từ service
        }


        [Test]
        public void UpdateDish_Success_ReturnsOk()
        {
            // Arrange
            var dishID = "1";  // Mã món ăn hợp lệ
            var input = new DishUpdateVM
            {
                DishID = dishID,
                DishName = "Updated Dish Name",
                ImageUrl = "https://example.com/updated-dish.jpg",
                DishCategoryID = 2,
                DishPrice = 15.99,
                Ingredients = new List<DishItemAddVM>
        {
            new DishItemAddVM { IngredientID = "Ingredient1", Quantity = 100, Unit = "g" },
            new DishItemAddVM { IngredientID = "Ingredient2", Quantity = 150, Unit = "g" }
        }
            };

            // Giả lập hành vi của service khi món ăn tồn tại và không có lỗi
            _mockDishService
                .Setup(service => service.UpdateDish(It.IsAny<UserToken>(), It.IsAny<DishUpdateVM>()))
                .Returns(""); // Trả về chuỗi rỗng chỉ ra rằng không có lỗi

            // Giả lập HttpContext với UserToken hợp lệ
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Khởi tạo UserToken hợp lệ
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Gán UserToken vào HttpContext
            _mockHttpContextAccessor.Setup(h => h.HttpContext).Returns(httpContext);

            // Act
            var result = _controller.UpdateDish(input) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "OKE"

            // Assert
            Assert.IsNotNull(result); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.AreEqual("OKE", result.Object); // Kiểm tra thông báo trả về là "OKE"
        }

        [Test]
        public void UpdateDish_DishNotFound_ReturnsError()
        {
            // Arrange
            var dishID = "1";  // Mã món ăn không tồn tại
            var input = new DishUpdateVM
            {
                DishID = dishID,
                DishName = "Updated Dish Name",
                ImageUrl = "https://example.com/updated-dish.jpg",
                DishCategoryID = 2,
                DishPrice = 15.99,
                Ingredients = new List<DishItemAddVM>
        {
            new DishItemAddVM { IngredientID = "Ingredient1", Quantity = 100, Unit = "g" }
        }
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập hành vi của service khi không tìm thấy món ăn
            _mockDishService
                .Setup(service => service.UpdateDish(It.IsAny<UserToken>(), It.IsAny<DishUpdateVM>()))
                .Returns(expectedErrorMessage.ToMessageForUser());

            // Giả lập HttpContext với UserToken hợp lệ
            var userToken = new UserToken { UserID = Guid.NewGuid() };
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor.Setup(h => h.HttpContext).Returns(httpContext);

            // Act
            var result = _controller.UpdateDish(input) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: "Món ăn không tồn tại."

            // Assert
            Assert.IsNotNull(result); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi
        }

    }
}
