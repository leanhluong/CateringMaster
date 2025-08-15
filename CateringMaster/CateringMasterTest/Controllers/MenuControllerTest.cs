using CateringMaster_Web.Constant;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.MenuVM;
using CateringMaster_Web.ViewModels.RoleVM;
using CloudinaryDotNet.Actions;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using NUnit.Framework;
using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Numerics;

namespace CateringMasterTest.Controllers
{
    public class MenuControllerTest
    {
        private Mock<IMenuService> _mockMenuService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private MenuController _controller;
        private Mock<DBM> _mockDBM;  // Mocking the DBM class directly

        [SetUp]
        public void Setup()
        {
            _mockMenuService = new Mock<IMenuService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập UserToken giả lập
            var httpContext = new DefaultHttpContext();
            var userToken = new UserToken { UserID = Guid.NewGuid() };
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            // Khởi tạo MenuController với các mock phụ thuộc
            _mockDBM = new Mock<DBM>();
            _controller = new MenuController(_mockMenuService.Object, _mockHttpContextAccessor.Object);
        }
        [Test]
        public void GetListMenuGroup_Success_ReturnsOk()
        {
            // Arrange
            var customerID = "customer123";
            var menuGroupList = new List<MenuGroupVM>
            {
                new MenuGroupVM
                {
                    MenuGroupID = 1,
                    MenuGroupName = "Breakfast",
                    Price = 10.5
                },
                new MenuGroupVM
                {
                    MenuGroupID = 2,
                    MenuGroupName = "Lunch",
                    Price = 15.0
                }
            };

            // Mock the service method to return a list of MenuGroupVM
            _mockMenuService
                .Setup(service => service.GetListMenuGroup(customerID, out menuGroupList))
                .Returns("");  // Simulate success (no error message)

            // Act
            var result = _controller.GetListMenuGroup(customerID) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Ensure the result status is "Ok"
            Assert.IsInstanceOf<List<MenuGroupVM>>(result.Object);  // Ensure the result object is a list of MenuGroupVM
            var resultList = result.Object as List<MenuGroupVM>;
            Assert.IsNotNull(resultList);  // Ensure the list is not null
            Assert.AreEqual(menuGroupList.Count, resultList.Count);  // Ensure the lists match in size
            Assert.AreEqual(menuGroupList[0].MenuGroupID, resultList[0].MenuGroupID);  // Compare MenuGroupID
        }

        [Test]
        public void GetListMenuGroup_Error_ReturnsError()
        {
            // Arrange
            var customerID = "customer123";
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Mock the service method to return an error message
            _mockMenuService
                .Setup(service => service.GetListMenuGroup(customerID, out It.Ref<List<MenuGroupVM>>.IsAny))
                .Returns(errorMessage);  // Simulate an error during service call

            // Act
            var result = _controller.GetListMenuGroup(customerID) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message matches
        }

        [Test]
        public void CreateWeeklyMenu_Success_ReturnsOk()
        {
            // Arrange
            var menuInsert = new MenuInsertVM
            {
                CustomerID = "123",
                MenuGroupID = 1,
                MenuCateID = 2,
                MenuDate = new DateTime(2024, 12, 20),
                MenuItems = new List<MenuItemInsertVM>
        {
            new MenuItemInsertVM { DishID = "1", DishCategoryID = 1 },
            new MenuItemInsertVM { DishID = "2", DishCategoryID = 2 }
        }
            };

            var dailyMenu = new DailyMenuVM
            {
                MenuID = "new-menu-id",
                MenuGroupID = 1,
                MenuDate = new DateTime(2024, 12, 20),
                MenuItems = new List<MenuItemVM>
        {
            new MenuItemVM { MenuItemID = "item-1", DishId = "1", DishCategoryID = 1 },
            new MenuItemVM { MenuItemID = "item-2", DishId = "2", DishCategoryID = 2 }
        }
            };

            // Mock service to simulate DB insertion
            _mockMenuService
                .Setup(service => service.InsertMenu(It.IsAny<UserToken>(), menuInsert, out dailyMenu))
                .Returns("");  // Simulate success (no error message)

            // Act
            var result = _controller.CreateWeeklyMenu(menuInsert) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Ensure the result status is OK
            Assert.AreEqual(dailyMenu.MenuID, ((DailyMenuVM)result.Object).MenuID);  // Check if the menu ID matches
        }

        [Test]
        public void CreateWeeklyMenu_NoContract_ReturnsError()
        {
            // Arrange
            var menuInsert = new MenuInsertVM
            {
                CustomerID = "123",
                MenuGroupID = 1,
                MenuCateID = 2,
                MenuDate = new DateTime(2024, 12, 20),
                MenuItems = new List<MenuItemInsertVM>
        {
            new MenuItemInsertVM { DishID = "1", DishCategoryID = 1 },
            new MenuItemInsertVM { DishID = "2", DishCategoryID = 2 }
        }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service to simulate error message (No contract found)
            _mockMenuService
                .Setup(service => service.InsertMenu(It.IsAny<UserToken>(), menuInsert, out It.Ref<DailyMenuVM>.IsAny))
                .Returns(errorMessage);  // Simulate error

            // Act
            var result = _controller.CreateWeeklyMenu(menuInsert) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message is correct
        }

        [Test]
        public void CreateWeeklyMenu_MenuAlreadyExists_ReturnsError()
        {
            // Arrange
            var menuInsert = new MenuInsertVM
            {
                CustomerID = "123",
                MenuGroupID = 1,
                MenuCateID = 2,
                MenuDate = new DateTime(2024, 12, 20),
                MenuItems = new List<MenuItemInsertVM>
        {
            new MenuItemInsertVM { DishID = "1", DishCategoryID = 1 },
            new MenuItemInsertVM { DishID = "2", DishCategoryID = 2 }
        }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service to simulate that the menu already exists
            _mockMenuService
                .Setup(service => service.InsertMenu(It.IsAny<UserToken>(), menuInsert, out It.Ref<DailyMenuVM>.IsAny))
                .Returns(errorMessage);  // Simulate menu already exists

            // Act
            var result = _controller.CreateWeeklyMenu(menuInsert) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message is correct
        }


        [Test]
        public void CreateWeeklyMenu_DatabaseError_ReturnsError()
        {
            // Arrange
            var menuInsert = new MenuInsertVM
            {
                CustomerID = "123",
                MenuGroupID = 1,
                MenuCateID = 2,
                MenuDate = new DateTime(2024, 12, 20),
                MenuItems = new List<MenuItemInsertVM>
        {
            new MenuItemInsertVM { DishID = "1", DishCategoryID = 1 },
            new MenuItemInsertVM { DishID = "2", DishCategoryID = 2 }
        }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service to simulate DB error during insertion
            _mockMenuService
                .Setup(service => service.InsertMenu(It.IsAny<UserToken>(), menuInsert, out It.Ref<DailyMenuVM>.IsAny))
                .Returns(errorMessage);  // Simulate DB error

            // Act
            var result = _controller.CreateWeeklyMenu(menuInsert) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message is correct
        }

        [Test]
        public void SaveWeeklyMenu_Success_ReturnsOk()
        {
            // Arrange
            var input = new SaveWeeklyMenuVM
            {
                CustomerID = "123",
                Date = new DateTime(2024, 12, 22)  // Chủ nhật
            };

            // Mock service to simulate DB interaction success
            _mockMenuService
                .Setup(service => service.SaveWeeklyMenu(It.IsAny<UserToken>(), input))
                .Returns("");  // Simulate success (no error message)

            // Act
            var result = _controller.SaveWeeklyMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Ensure the result status is OK
            Assert.AreEqual("Oke", result.Object);  // Ensure the success message is correct
        }

        [Test]
        public void SaveWeeklyMenu_NoMenuForWeek_ReturnsError()
        {
            // Arrange
            var input = new SaveWeeklyMenuVM
            {
                CustomerID = "123",
                Date = new DateTime(2024, 12, 22)  // Chủ nhật
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service to simulate DB interaction that returns no menu for the week
            _mockMenuService
                .Setup(service => service.SaveWeeklyMenu(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Simulate "no menu found" error

            // Act
            var result = _controller.SaveWeeklyMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message is correct
        }

        [Test]
        public void SaveWeeklyMenu_DatabaseError_ReturnsError()
        {
            // Arrange
            var input = new SaveWeeklyMenuVM
            {
                CustomerID = "123",
                Date = new DateTime(2024, 12, 22)  // Chủ nhật
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock service to simulate DB error (e.g., error in saving data)
            _mockMenuService
                .Setup(service => service.SaveWeeklyMenu(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);  // Simulate DB error

            // Act
            var result = _controller.SaveWeeklyMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message is correct
        }

        [Test]
        public void GetListMenuItem_Success_ReturnsMenuItemList()
        {
            // Arrange
            var categoryId = 1;
            var name = "Chicken";
            var dishList = new List<DishVM>
            {
                new DishVM { DishID = "1", Name = "Chicken Curry" },
                new DishVM { DishID = "2", Name = "Grilled Chicken" }
            };

            // Mock service method to return success with the dish list
            _mockMenuService
                .Setup(service => service.GetListMenuItem(categoryId, name, out dishList))
                .Returns("");  // Simulate success (no error message)

            // Act
            var result = _controller.GetListMenuItem(categoryId, name) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Ensure the result status is OK
            var resultList = result.Object as List<DishVM>;
            Assert.IsNotNull(resultList);  // Ensure the result list is not null
            Assert.AreEqual(dishList.Count, resultList.Count);  // Ensure the lists match in size
            Assert.AreEqual(dishList[0].DishID, resultList[0].DishID);  // Compare DishID
            Assert.AreEqual(dishList[1].Name, resultList[1].Name);  // Compare Name
        }
        [Test]
        public void GetListMenuItem_NoItemsFound_ReturnsEmptyList()
        {
            // Arrange
            var categoryId = 1;
            var name = "NonExistentDish";
            var emptyDishList = new List<DishVM>();  // Empty list when no dishes are found

            // Mock service method to return an empty list
            _mockMenuService
                .Setup(service => service.GetListMenuItem(categoryId, name, out emptyDishList))
                .Returns("");  // Simulate success (no error message)

            // Act
            var result = _controller.GetListMenuItem(categoryId, name) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Ensure the result status is OK
            var resultList = result.Object as List<DishVM>;
            Assert.IsNotNull(resultList);  // Ensure the result list is not null
            Assert.AreEqual(0, resultList.Count);  // Ensure the list is empty
        }
        [Test]
        public void GetListMenuItem_DatabaseError_ReturnsError()
        {
            // Arrange
            var categoryId = 1;
            var name = "Chicken";
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Mock service method to simulate a database error
            _mockMenuService
                .Setup(service => service.GetListMenuItem(categoryId, name, out It.Ref<List<DishVM>>.IsAny))
                .Returns(errorMessage);  // Simulate database error

            // Act
            var result = _controller.GetListMenuItem(categoryId, name) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Ensure the result status is "Error"
            Assert.AreEqual(errorMessage, result.Object);  // Ensure the error message is correct
        }

        [Test]
        public void GetListMenuItem_WithSpecificName_ReturnsFilteredList()
        {
            // Arrange
            var categoryId = 1;
            var name = "Grilled Chicken";
            var filteredDishList = new List<DishVM>
            {
                new DishVM { DishID = "2", Name = "Grilled Chicken" }
            };

            // Mock service method to return a filtered list of dishes by name
            _mockMenuService
                .Setup(service => service.GetListMenuItem(categoryId, name, out filteredDishList))
                .Returns("");  // Simulate success (no error message)

            // Act
            var result = _controller.GetListMenuItem(categoryId, name) as Result;

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Ensure the result status is OK
            var resultList = result.Object as List<DishVM>;
            Assert.IsNotNull(resultList);  // Ensure the result list is not null
            Assert.AreEqual(filteredDishList.Count, resultList.Count);  // Ensure the filtered list size matches
            Assert.AreEqual(filteredDishList[0].DishID, resultList[0].DishID);  // Compare DishID
            Assert.AreEqual(filteredDishList[0].Name, resultList[0].Name);  // Compare Name
        }

        [Test]
        public void GetMenuDetailByWeekMenuID_Success_ReturnsMenuDetails()
        {
            // Arrange
            var weeklyMenuID = "week123";

            // Giả lập dữ liệu trả về
            var expectedWeekMenu = new WeekMenuVM
            {
                WeeklyMenuID = "week123",
                CustomerID = "cust123",
                CustomerName = "Customer A",
                FromDate = DateTime.Parse("2024-12-01"),
                ToDate = DateTime.Parse("2024-12-07"),
                Notes = "Special menu for this week",
                Status = 1,
                IsDraft = false
            };

            var expectedDailyMenus = new List<DailyMenuVM>
            {
                new DailyMenuVM
                {
                    MenuID = "menu1",
                    MenuGroupID = 1,
                    MenuDate = DateTime.Parse("2024-12-01"),
                    MenuItems = new List<MenuItemVM>
                    {
                        new MenuItemVM { MenuItemID = "item1", DishId = "dish1", DishCategoryID = 1, DishName = "Dish 1", Notes = "No notes" }
                    }
                },
                new DailyMenuVM
                {
                    MenuID = "menu2",
                    MenuGroupID = 2,
                    MenuDate = DateTime.Parse("2024-12-02"),
                    MenuItems = new List<MenuItemVM>
                    {
                        new MenuItemVM { MenuItemID = "item2", DishId = "dish2", DishCategoryID = 2, DishName = "Dish 2", Notes = "Some notes" }
                    }
                }
            };

            // Giả lập truy vấn thành công
            _mockMenuService
                .Setup(service => service.GetMenuDetailByWeekMenuID(It.IsAny<UserToken>(), weeklyMenuID, out It.Ref<dynamic>.IsAny))
                .Returns("")  // Giả lập không có lỗi
                .Callback((UserToken token, string id, out dynamic results) =>
                {
                    // Tạo đối tượng ExpandoObject cho results
                    results = new ExpandoObject();

                    // Gán dữ liệu cho results
                    results.WeeklyMenu = expectedWeekMenu;
                    results.ListMenu = expectedDailyMenus;
                });

            // Act
            var result = _controller.GetMenuDetailByWeekMenuID(weeklyMenuID) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là Ok

            var resultObj = result.Object as ExpandoObject;
            Assert.IsNotNull(resultObj);  // Đảm bảo kết quả không null

            var listMenu = (List<DailyMenuVM>)((IDictionary<string, object>)resultObj)["ListMenu"];
            Assert.AreEqual(expectedDailyMenus.Count, listMenu.Count);  // Kiểm tra số lượng Menu

            var weeklyMenu = (WeekMenuVM)((IDictionary<string, object>)resultObj)["WeeklyMenu"];
            Assert.AreEqual(expectedWeekMenu.WeeklyMenuID, weeklyMenu.WeeklyMenuID);  // So sánh WeeklyMenuID
        }

        [Test]
        public void GetMenuDetailByWeekMenuID_Error_ReturnsErrorMessage()
        {
            // Arrange
            var weeklyMenuID = "week123";
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập truy vấn gặp lỗi
            _mockMenuService
                .Setup(service => service.GetMenuDetailByWeekMenuID(It.IsAny<UserToken>(), weeklyMenuID, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage)  // Trả về thông báo lỗi
                .Callback((UserToken token, string id, out dynamic results) =>
                {
                    results = null;  // Không có dữ liệu
                });

            // Act
            var result = _controller.GetMenuDetailByWeekMenuID(weeklyMenuID) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi đúng như mong đợi

            // Optionally, log the result for debugging purposes
            Console.WriteLine($"Result Status: {result.Status}");
            Console.WriteLine($"Error Message: {result.Object}");
        }


        [Test]
        public void GetMenuDetail_ReturnsSuccess_WhenServiceSucceeds()
        {
            // Arrange
            var customerId = "cust123";
            var startDate = DateTime.Parse("2024-12-01");

            // Giả lập dữ liệu trả về
            var expectedWeekMenu = new WeekMenuVM
            {
                WeeklyMenuID = "week123",
                CustomerID = "cust123",
                CustomerName = "Customer A",
                FromDate = DateTime.Parse("2024-12-01"),
                ToDate = DateTime.Parse("2024-12-07"),
                Notes = "Special menu for this week",
                Status = 1,
                IsDraft = false
            };

            var expectedDailyMenus = new List<DailyMenuVM>
            {
                new DailyMenuVM
                {
                    MenuID = "menu1",
                    MenuGroupID = 1,
                    MenuDate = DateTime.Parse("2024-12-01"),
                    MenuItems = new List<MenuItemVM>
                    {
                        new MenuItemVM { MenuItemID = "item1", DishId = "dish1", DishCategoryID = 1, DishName = "Dish 1", Notes = "No notes" }
                    }
                },
                new DailyMenuVM
                {
                    MenuID = "menu2",
                    MenuGroupID = 2,
                    MenuDate = DateTime.Parse("2024-12-02"),
                    MenuItems = new List<MenuItemVM>
                    {
                        new MenuItemVM { MenuItemID = "item2", DishId = "dish2", DishCategoryID = 2, DishName = "Dish 2", Notes = "Some notes" }
                    }
                }
            };

            // Giả lập truy vấn thành công
            _mockMenuService
                .Setup(service => service.GetMenuWeekDetail(It.IsAny<UserToken>(), It.IsAny<SearchMenuVM>(), out It.Ref<dynamic>.IsAny))
                .Returns("") // Giả lập không có lỗi
                .Callback((UserToken token, SearchMenuVM input, out dynamic results) =>
                {
                    // Tạo đối tượng ExpandoObject cho results
                    results = new ExpandoObject();
                    results.WeeklyMenu = expectedWeekMenu;
                    results.ListMenu = expectedDailyMenus;
                });

            // Act
            var result = _controller.GetMenuDetail(customerId, startDate) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là Ok

            var resultObj = result.Object as ExpandoObject;
            Assert.IsNotNull(resultObj);  // Đảm bảo kết quả không null

            var listMenu = (List<DailyMenuVM>)((IDictionary<string, object>)resultObj)["ListMenu"];
            Assert.AreEqual(expectedDailyMenus.Count, listMenu.Count);  // Kiểm tra số lượng Menu

            var weeklyMenu = (WeekMenuVM)((IDictionary<string, object>)resultObj)["WeeklyMenu"];
            Assert.AreEqual(expectedWeekMenu.WeeklyMenuID, weeklyMenu.WeeklyMenuID);  // So sánh WeeklyMenuID
        }

        [Test]
        public void GetMenuDetail_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var customerId = "cust123";
            var startDate = DateTime.Parse("2024-12-01");

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập dịch vụ trả về thông báo lỗi
            _mockMenuService
                .Setup(service => service.GetMenuWeekDetail(It.IsAny<UserToken>(), It.IsAny<SearchMenuVM>(), out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage)  // Trả về thông báo lỗi
                .Callback((UserToken token, SearchMenuVM input, out dynamic results) =>
                {
                    results = null;  // Không có dữ liệu trả về
                });

            // Act
            var result = _controller.GetMenuDetail(customerId, startDate) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi đúng như mong đợi

            // Log the result for debugging purposes (optional)
            Console.WriteLine($"Result Status: {result.Status}");
            Console.WriteLine($"Error Message: {result.Object}");
        }

        [Test]
        public void GetMenu_ReturnsSuccess_WhenServiceSucceeds()
        {
            // Arrange
            var menuID = "menu123";
            var expectedMenu = new DailyMenuVM
            {
                MenuID = "menu123",
                MenuGroupID = 1,
                MenuDate = DateTime.Parse("2024-12-01"),
                MenuItems = new List<MenuItemVM>
        {
            new MenuItemVM { MenuItemID = "item1", DishId = "dish1", DishCategoryID = 1, DishName = "Dish 1", Notes = "No notes" },
            new MenuItemVM { MenuItemID = "item2", DishId = "dish2", DishCategoryID = 2, DishName = "Dish 2", Notes = "Some notes" }
        }
            };

            // Giả lập dịch vụ trả về kết quả hợp lệ
            _mockMenuService
                .Setup(service => service.GetMenu(It.IsAny<UserToken>(), menuID, out It.Ref<DailyMenuVM>.IsAny))
                .Returns("") // Giả lập không có lỗi
                .Callback((UserToken token, string id, out DailyMenuVM result) =>
                {
                    result = expectedMenu; // Gán kết quả trả về cho result
                });

            // Act
            var result = _controller.GetMenu(menuID) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là Ok

            var resultMenu = result.Object as DailyMenuVM;
            Assert.IsNotNull(resultMenu);  // Đảm bảo kết quả là một đối tượng menu không null
            Assert.AreEqual(expectedMenu.MenuID, resultMenu.MenuID);  // Kiểm tra MenuID
            Assert.AreEqual(expectedMenu.MenuItems.Count, resultMenu.MenuItems.Count);  // Kiểm tra số lượng món ăn
            Assert.AreEqual(expectedMenu.MenuItems[0].DishName, resultMenu.MenuItems[0].DishName);  // Kiểm tra món ăn
        }

        [Test]
        public void GetMenu_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var menuID = "menu123";
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập dịch vụ trả về thông báo lỗi
            _mockMenuService
                .Setup(service => service.GetMenu(It.IsAny<UserToken>(), menuID, out It.Ref<DailyMenuVM>.IsAny))
                .Returns(errorMessage)  // Trả về thông báo lỗi
                .Callback((UserToken token, string id, out DailyMenuVM result) =>
                {
                    result = null;  // Không có dữ liệu trả về
                });

            // Act
            var result = _controller.GetMenu(menuID) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi đúng như mong đợi

            // Log the result for debugging purposes (optional)
            Console.WriteLine($"Result Status: {result.Status}");
            Console.WriteLine($"Error Message: {result.Object}");
        }

        [Test]
        public void GetMenuWeekDetailForCustomer_ReturnsSuccess_WhenServiceSucceeds()
        {
            // Arrange
            var startDate = DateTime.Parse("2024-12-01");
            var expectedWeekMenu = new WeekMenuVM
            {
                WeeklyMenuID = "week123",
                CustomerID = "cust123",
                CustomerName = "Customer A",
                FromDate = DateTime.Parse("2024-12-01"),
                ToDate = DateTime.Parse("2024-12-07"),
                Notes = "Special menu for this week",
                Status = 1,
                IsDraft = false
            };

            var expectedDailyMenus = new List<DailyMenuVM>
            {
                new DailyMenuVM
                {
                    MenuID = "menu1",
                    MenuGroupID = 1,
                    MenuDate = DateTime.Parse("2024-12-01"),
                    MenuItems = new List<MenuItemVM>
                    {
                        new MenuItemVM { MenuItemID = "item1", DishId = "dish1", DishCategoryID = 1, DishName = "Dish 1", Notes = "No notes" }
                    }
                },
                new DailyMenuVM
                {
                    MenuID = "menu2",
                    MenuGroupID = 2,
                    MenuDate = DateTime.Parse("2024-12-02"),
                    MenuItems = new List<MenuItemVM>
                    {
                        new MenuItemVM { MenuItemID = "item2", DishId = "dish2", DishCategoryID = 2, DishName = "Dish 2", Notes = "Some notes" }
                    }
                }
            };

            // Giả lập dịch vụ trả về kết quả hợp lệ
            _mockMenuService
                .Setup(service => service.GetMenuWeekDetailForCustomer(It.IsAny<UserToken>(), startDate, out It.Ref<dynamic>.IsAny))
                .Returns("") // Giả lập không có lỗi
                .Callback((UserToken token, DateTime date, out dynamic result) =>
                {
                    result = new ExpandoObject();
                    result.WeeklyMenu = expectedWeekMenu;
                    result.ListMenu = expectedDailyMenus;
                });

            // Act
            var result = _controller.GetMenuWeekDetailForCustomer(startDate) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là Ok

            var resultObj = result.Object as ExpandoObject;
            Assert.IsNotNull(resultObj);  // Đảm bảo kết quả là một ExpandoObject không null

            var listMenu = (List<DailyMenuVM>)((IDictionary<string, object>)resultObj)["ListMenu"];
            Assert.AreEqual(expectedDailyMenus.Count, listMenu.Count);  // Kiểm tra số lượng Menu

            var weeklyMenu = (WeekMenuVM)((IDictionary<string, object>)resultObj)["WeeklyMenu"];
            Assert.AreEqual(expectedWeekMenu.WeeklyMenuID, weeklyMenu.WeeklyMenuID);  // So sánh WeeklyMenuID
        }

        [Test]
        public void GetMenuWeekDetailForCustomer_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var startDate = DateTime.Parse("2024-12-01");
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập dịch vụ trả về thông báo lỗi
            _mockMenuService
                .Setup(service => service.GetMenuWeekDetailForCustomer(It.IsAny<UserToken>(), startDate, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage)  // Trả về thông báo lỗi
                .Callback((UserToken token, DateTime date, out dynamic result) =>
                {
                    result = null;  // Không có dữ liệu trả về
                });

            // Act
            var result = _controller.GetMenuWeekDetailForCustomer(startDate) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi đúng như mong đợi

            // Log the result for debugging purposes (optional)
            Console.WriteLine($"Result Status: {result.Status}");
            Console.WriteLine($"Error Message: {result.Object}");
        }

        [Test]
        public void ConfirmMenu_ReturnsOk_WhenServiceSucceeds()
        {
            // Arrange
            var input = new ConfirmMenuVM
            {
                WeeklyMenuID = "week123"
            };

            // Giả lập dịch vụ ConfirmMenu trả về một chuỗi rỗng (không có lỗi)
            _mockMenuService
                .Setup(service => service.ConfirmMenu(It.IsAny<UserToken>(), input))
                .Returns(""); // No error, indicating success

            // Act
            var result = _controller.ConfirmMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Trạng thái trả về là OK
            Assert.AreEqual("OK", result.Object);  // Dữ liệu trả về là "OK"
        }

        [Test]
        public void ConfirmMenu_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var input = new ConfirmMenuVM
            {
                WeeklyMenuID = "week123"
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập dịch vụ ConfirmMenu trả về thông báo lỗi
            _mockMenuService
                .Setup(service => service.ConfirmMenu(It.IsAny<UserToken>(), input))
                .Returns(errorMessage); // Trả về lỗi

            // Act
            var result = _controller.ConfirmMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Dữ liệu trả về là thông báo lỗi
        }

        [Test]
        public void ConfirmMenu_ReturnsError_WhenExceptionOccurs()
        {
            // Arrange
            var input = new ConfirmMenuVM
            {
                WeeklyMenuID = "week123"
            };

            // Giả lập dịch vụ ConfirmMenu ném ra ngoại lệ
            _mockMenuService
                .Setup(service => service.ConfirmMenu(It.IsAny<UserToken>(), input))
                .Throws(new Exception("Unexpected error during confirming menu"));

            // Act
            var result = _controller.ConfirmMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Trạng thái trả về là Error
            Assert.AreEqual("Unexpected error during confirming menu", result.Object);  // Kiểm tra thông báo lỗi là "Unexpected error during confirming menu"
        }

        [Test]
        public void CancelMenu_ReturnsOk_WhenServiceSucceeds()
        {
            // Arrange
            var input = new CancelMenuVM
            {
                WeeklyMenuID = "week123",
                Notes = "Menu cancellation"
            };

            // Giả lập dịch vụ CancelMenu trả về kết quả thành công (không có lỗi)
            _mockMenuService
                .Setup(service => service.CancelMenu(It.IsAny<UserToken>(), input))
                .Returns(""); // Không có lỗi, trả về chuỗi rỗng (thành công)

            // Act
            var result = _controller.CancelMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là OK
            Assert.AreEqual("OK", result.Object);  // Kiểm tra thông báo trả về là "OK"
        }

        [Test]
        public void CancelMenu_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var input = new CancelMenuVM
            {
                WeeklyMenuID = "week123",
                Notes = "Menu cancellation failed"
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập dịch vụ CancelMenu ném ra thông báo lỗi
            _mockMenuService
                .Setup(service => service.CancelMenu(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);

            // Act
            var result = _controller.CancelMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi là "Database connection failed"
        }

        [Test]
        public void CancelMenu_ReturnsError_WhenExceptionOccurs()
        {
            // Arrange
            var input = new CancelMenuVM
            {
                WeeklyMenuID = "week123",
                Notes = "Menu cancellation error"
            };

            // Giả lập dịch vụ CancelMenu ném ra ngoại lệ
            _mockMenuService
                .Setup(service => service.CancelMenu(It.IsAny<UserToken>(), input))
                .Throws(new Exception("Unexpected error during cancellation"));

            // Act
            var result = _controller.CancelMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual("Unexpected error during cancellation", result.Object);  // Kiểm tra thông báo lỗi là "Unexpected error during cancellation"
        }

        [Test]
        public void NoteMenuDish_ReturnsOk_WhenServiceSucceeds()
        {
            // Arrange
            var input = new NoteDisMenuVM
            {
                MenuItemID = "menuItem123",
                Notes = "Dish is good"
            };

            // Giả lập dịch vụ NoteMenuDish trả về kết quả thành công (không có lỗi)
            _mockMenuService
                .Setup(service => service.NoteMenuDish(It.IsAny<UserToken>(), input))
                .Returns(""); // Không có lỗi, trả về chuỗi rỗng (thành công)

            // Act
            var result = _controller.NoteMenuDish(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là OK
            Assert.AreEqual("OK", result.Object);  // Kiểm tra thông báo trả về là "OK"
        }

        [Test]
        public void NoteMenuDish_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var input = new NoteDisMenuVM
            {
                MenuItemID = "menuItem123",
                Notes = "Dish is bad"
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập dịch vụ NoteMenuDish trả về thông báo lỗi
            _mockMenuService
                .Setup(service => service.NoteMenuDish(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);

            // Act
            var result = _controller.NoteMenuDish(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi là "Database connection failed"
        }

        [Test]
        public void NoteMenuDish_ReturnsError_WhenExceptionOccurs()
        {
            // Arrange
            var input = new NoteDisMenuVM
            {
                MenuItemID = "menuItem123",
                Notes = "Dish is good"
            };

            // Giả lập dịch vụ NoteMenuDish ném ra ngoại lệ
            _mockMenuService
                .Setup(service => service.NoteMenuDish(It.IsAny<UserToken>(), input))
                .Throws(new Exception("Unexpected error during updating dish notes"));

            // Act
            var result = _controller.NoteMenuDish(input) as Result;

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual("Unexpected error during updating dish notes", result.Object);  // Kiểm tra thông báo lỗi là "Unexpected error during updating dish notes"
        }

        [Test]
        public void UpdateMenu_ReturnsSuccess_WhenMenuUpdatedSuccessfully()
        {
            // Arrange
            var input = new MenuUpdateVM
            {
                MenuID = "menu123",
                MenuCateID = 1,
                MenuItems = new List<MenuItemUpateVM>
                {
                    new MenuItemUpateVM { MenuItemID = "item1", DishID = "dish1" },
                    new MenuItemUpateVM { MenuItemID = "item2", DishID = "dish2" }
                }
            };

            // Giả lập rằng phương thức UpdateMenu của dịch vụ thực hiện thành công
            _mockMenuService
                .Setup(service => service.UpdateMenu(It.IsAny<UserToken>(), input))
                .Returns(""); // Không có lỗi, trả về chuỗi trống

            // Act
            var result = _controller.UpdateMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Trạng thái trả về là Ok
            Assert.AreEqual("Update Menu successfull", result.Object); // Kiểm tra thông báo "Update Menu successfull"
        }

        [Test]
        public void UpdateMenu_ReturnsError_WhenBulkMergeFails()
        {
            // Arrange
            var input = new MenuUpdateVM
            {
                MenuID = "menu123",
                MenuCateID = 1,
                MenuItems = new List<MenuItemUpateVM>
                {
                    new MenuItemUpateVM { MenuItemID = "item1", DishID = "dish1" },
                    new MenuItemUpateVM { MenuItemID = "item2", DishID = "dish2" }
                }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập phương thức UpdateMenu ném ra lỗi khi gọi BulkMerge
            _mockMenuService
                .Setup(service => service.UpdateMenu(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);

            // Act
            var result = _controller.UpdateMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateMenu_ReturnsError_WhenGetListFails()
        {
            // Arrange
            var input = new MenuUpdateVM
            {
                MenuID = "menu123",
                MenuCateID = 1,
                MenuItems = new List<MenuItemUpateVM>
                {
                    new MenuItemUpateVM { MenuItemID = "item1", DishID = "dish1" },
                    new MenuItemUpateVM { MenuItemID = "item2", DishID = "dish2" }
                }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập rằng phương thức GetList trong DBM gặp lỗi
            _mockMenuService
                .Setup(service => service.UpdateMenu(It.IsAny<UserToken>(), input))
                .Returns(errorMessage);

            // Act
            var result = _controller.UpdateMenu(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Trạng thái trả về là Error
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi là "Error when fetching menu items"
        }

        [Test]
        public void GetListCustomerByHeadChef_ReturnsCustomerList_WhenSuccessful()
        {
            // Arrange
            var inputTextSearch = "Test";
            int pageSize = 10;
            int currentPage = 1;

            var mockCustomers = new List<CusByHeadChefVM>
            {
                new CusByHeadChefVM { CustomerID = "C001", CompanyName = "Company 1", IsActive = true },
                new CusByHeadChefVM { CustomerID = "C002", CompanyName = "Company 2", IsActive = true }
            };

            dynamic mockResult = new ExpandoObject();
            mockResult.Total = mockCustomers.Count;
            mockResult.customers = mockCustomers;

            // Giả lập phương thức GetListCustomerByHeadChef trả về kết quả mock
            _mockMenuService.Setup(service => service.GetListCustomerByHeadChef(It.IsAny<UserToken>(), inputTextSearch, pageSize, currentPage, out mockResult))
                            .Returns("");

            // Act
            var result = _controller.GetListCustomerByHeadChef(inputTextSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual(2, ((dynamic)result.Object).Total);  // Kiểm tra tổng số khách hàng
            Assert.AreEqual(2, ((dynamic)result.Object).customers.Count);  // Kiểm tra số lượng khách hàng trong kết quả
        }

        [Test]
        public void GetListCustomerByHeadChef_ReturnsError_WhenServiceReturnsError()
        {
            // Arrange
            var inputTextSearch = "Test";
            int pageSize = 10;
            int currentPage = 1;

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập phương thức trả về thông báo lỗi
            _mockMenuService.Setup(service => service.GetListCustomerByHeadChef(It.IsAny<UserToken>(), inputTextSearch, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                            .Returns(errorMessage);

            // Act
            var result = _controller.GetListCustomerByHeadChef(inputTextSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là lỗi
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetListCustomerByHeadChef_ReturnsError_WhenTextSearchIsNullOrEmpty()
        {
            // Arrange
            string inputTextSearch = null;  // Hoặc bạn có thể dùng "" để thử với chuỗi rỗng
            int pageSize = 10;
            int currentPage = 1;

            // Giả lập phương thức không trả về lỗi
            dynamic mockResult = new ExpandoObject();
            mockResult.Total = 0;
            mockResult.customers = new List<CusByHeadChefVM>();

            _mockMenuService.Setup(service => service.GetListCustomerByHeadChef(It.IsAny<UserToken>(), inputTextSearch, pageSize, currentPage, out mockResult))
                            .Returns("");

            // Act
            var result = _controller.GetListCustomerByHeadChef(inputTextSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual(0, ((dynamic)result.Object).Total);  // Kiểm tra kết quả không có khách hàng
        }

        [Test]
        public void GetListCustomerByHeadChef_ReturnsError_WhenDataIsInvalid()
        {
            // Arrange
            var inputTextSearch = "Test";
            int pageSize = 10;
            int currentPage = 1;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập trường hợp trả về dữ liệu không hợp lệ
            _mockMenuService.Setup(service => service.GetListCustomerByHeadChef(It.IsAny<UserToken>(), inputTextSearch, pageSize, currentPage, out It.Ref<dynamic>.IsAny))
                            .Returns(errorMessage);

            // Act
            var result = _controller.GetListCustomerByHeadChef(inputTextSearch, pageSize, currentPage) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddMenuCategory_ReturnsSuccess_WhenCategoryAddedSuccessfully()
        {
            // Arrange
            var input = new MenuCateAddVM
            {
                Name = "New Menu Category"
            };

            // Giả lập kết quả khi gọi phương thức DBM.GetList không có lỗi và danh mục chưa tồn tại
            _mockMenuService.Setup(service => service.AddMenuCategory(It.IsAny<MenuCateAddVM>()))
                            .Returns("");

            // Act
            var result = _controller.AddMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là thành công
            Assert.AreEqual("Oke", result.Object);  // Kiểm tra thông điệp trả về
        }

        [Test]
        public void AddMenuCategory_ReturnsError_WhenCategoryNameAlreadyExists()
        {
            // Arrange
            var input = new MenuCateAddVM
            {
                Name = "Existing Menu Category"  // Giả sử tên này đã tồn tại trong cơ sở dữ liệu
            };

            // Giả lập danh sách các loại thực đơn đã tồn tại trong cơ sở dữ liệu
            var existingCategories = new List<MenuCateVM>
            {
                new MenuCateVM { MenuCateName = "Existing Menu Category" }
            };

            // Giả lập phương thức DBM.GetList để trả về danh sách các loại thực đơn đã tồn tại
            _mockMenuService.Setup(service => service.AddMenuCategory(It.IsAny<MenuCateAddVM>()))
                            .Returns((MenuCateAddVM menuCateAddVM) =>
                            {
                                // Giả lập DBM.GetList để trả về danh sách các loại thực đơn đã tồn tại
                                var results = existingCategories;
                                // Kiểm tra nếu tên loại thực đơn đã tồn tại
                                if (results.Any(c => c.MenuCateName == menuCateAddVM.Name))
                                {
                                    return "Tên loại thực đơn đã tồn tại.".ToMessageForUser();
                                }
                                return "";  // Nếu không có lỗi thì trả về một chuỗi trống
                            });

            // Act
            var result = _controller.AddMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là lỗi
            Assert.AreEqual("Tên loại thực đơn đã tồn tại.", result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddMenuCategory_ReturnsError_WhenDatabaseOperationFails()
        {
            // Arrange
            var input = new MenuCateAddVM
            {
                Name = "New Menu Category"
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập khi DBM.GetList trả về lỗi
            _mockMenuService.Setup(service => service.AddMenuCategory(It.IsAny<MenuCateAddVM>()))
                            .Returns(errorMessage);

            // Act
            var result = _controller.AddMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là lỗi
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddMenuCategory_ReturnsError_WhenDatabaseInsertFails()
        {
            // Arrange
            var input = new MenuCateAddVM
            {
                Name = "New Menu Category"
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Giả lập lỗi khi thực hiện BulkCopy vào cơ sở dữ liệu
            _mockMenuService.Setup(service => service.AddMenuCategory(It.IsAny<MenuCateAddVM>()))
                            .Returns(errorMessage);

            // Act
            var result = _controller.AddMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là lỗi
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddSubMenuCategory_ReturnsError_WhenTotalRatioNot100()
        {
            // Arrange
            var input = new SubMenuCateAddVM
            {
                Name = "New Sub Menu Category",
                MinValue = 10,
                MaxValue = 100,
                MenuCateID = 1,
                MenuDishCates = new List<MenuDishCateAddVM>
            {
                new MenuDishCateAddVM { DishCategoryID = 1, Ratio = 50, Quantity = 2 },
                new MenuDishCateAddVM { DishCategoryID = 2, Ratio = 30, Quantity = 3 }
            }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock DBM and service
            _mockMenuService.Setup(service => service.AddSubMenuCategory(It.IsAny<SubMenuCateAddVM>()))
                            .Returns(errorMessage);

            // Act
            var result = _controller.AddSubMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là lỗi
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }


        [Test]
        public void AddSubMenuCategory_ReturnsError_WhenCategoryExists()
        {
            // Arrange
            var input = new SubMenuCateAddVM
            {
                Name = "Existing Sub Menu Category",
                MinValue = 10,
                MaxValue = 100,
                MenuCateID = 1,
                MenuDishCates = new List<MenuDishCateAddVM>
        {
            new MenuDishCateAddVM { DishCategoryID = 1, Ratio = 50, Quantity = 2 },
            new MenuDishCateAddVM { DishCategoryID = 2, Ratio = 50, Quantity = 3 }
        }
            };
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Mock dịch vụ để trả về thông báo lỗi khi tên loại thực đơn đã tồn tại
            _mockMenuService.Setup(service => service.AddSubMenuCategory(It.IsAny<SubMenuCateAddVM>()))
                            .Returns(errorMessage);

            // Act
            var result = _controller.AddSubMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là lỗi
            Assert.AreEqual(errorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddSubMenuCategory_ReturnsSuccess_WhenCategoryIsAddedSuccessfully()
        {
            // Arrange
            var input = new SubMenuCateAddVM
            {
                Name = "New Valid Sub Menu Category",
                MinValue = 10,
                MaxValue = 100,
                MenuCateID = 1,
                MenuDishCates = new List<MenuDishCateAddVM>
        {
            new MenuDishCateAddVM { DishCategoryID = 1, Ratio = 50, Quantity = 2 },
            new MenuDishCateAddVM { DishCategoryID = 2, Ratio = 50, Quantity = 3 }
        }
            };

            // Mock DBM methods to simulate successful addition of SubMenuCategory
            _mockMenuService.Setup(service => service.AddSubMenuCategory(It.IsAny<SubMenuCateAddVM>()))
                            .Returns("");  // Return empty string to simulate success

            // Act
            var result = _controller.AddSubMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là thành công
            Assert.AreEqual("Oke", result.Object);  // Kiểm tra thông báo thành công
        }

        [Test]
        public void GetListMenuCategory_ReturnsOk_WhenDataIsAvailable()
        {
            // Arrange
            var menuCateID = 1;
            var subMenuCateList = new List<SubMenuCateVM>
            {
                new SubMenuCateVM
                {
                    SubMenuCateID = 1,
                    SubMenuCateName = "Starter",
                    MinValue = 0,
                    MaxValue = 10,
                    MenuCateID = menuCateID,
                    IsDelete = false,
                    MenuDishCates = new List<MenuDishCateVM>
                    {
                        new MenuDishCateVM
                        {
                            ID = 1,
                            SubMenuCateID = 1,
                            DishCategoryID = 101,
                            DishCategoryName = "Appetizer",
                            Quantity = 2,
                            Ratio = 50
                        }
                    }
                }
            };

            // Mock dịch vụ trả về danh sách SubMenuCateVM
            _mockMenuService.Setup(service => service.GetListMenuCategory(menuCateID, out subMenuCateList)).Returns("");

            // Act
            var result = _controller.GetListMenuCategory(menuCateID);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái của Result là "Ok"

            var data = result.Object as List<SubMenuCateVM>;
            Assert.IsNotNull(data);
            Assert.AreEqual(subMenuCateList.Count, data.Count);
            Assert.AreEqual(subMenuCateList[0].SubMenuCateID, data[0].SubMenuCateID);
            Assert.AreEqual(subMenuCateList[0].MenuDishCates.Count, data[0].MenuDishCates.Count);
        }

        [Test]
        public void GetListMenuCategory_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var menuCateID = -1; // MenuCateID không hợp lệ
            List<SubMenuCateVM> subMenuCateList = null;

            // Mock dịch vụ trả về lỗi
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.GetListMenuCategory(menuCateID, out subMenuCateList))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetListMenuCategory(menuCateID);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là "Error"
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetDetailMenuCateForSetting_ReturnsOk_WhenDataIsAvailable()
        {
            // Arrange
            var subMenuCateID = 1;
            var expectedResult = new SubMenuCateVM
            {
                SubMenuCateID = subMenuCateID,
                SubMenuCateName = "Test SubMenu",
                MinValue = 0,
                MaxValue = 100,
                MenuCateID = 10,
                IsDelete = false,
                MenuDishCates = new List<MenuDishCateVM>
        {
            new MenuDishCateVM
            {
                ID = 1,
                SubMenuCateID = subMenuCateID,
                DishCategoryID = 101,
                DishCategoryName = "Starter",
                Quantity = 2,
                Ratio = 50
            }
        }
            };

            // Mock dịch vụ trả về dữ liệu hợp lệ
            _mockMenuService
                .Setup(service => service.GetDetailMenuCateForSetting(subMenuCateID, out expectedResult))
                .Returns("");

            // Act
            var result = _controller.GetDetailMenuCateForSetting(subMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            var actualResult = result.Object as SubMenuCateVM;
            Assert.IsNotNull(actualResult);
            Assert.AreEqual(expectedResult.SubMenuCateID, actualResult.SubMenuCateID);
            Assert.AreEqual(expectedResult.MenuDishCates.Count, actualResult.MenuDishCates.Count);
            Assert.AreEqual(expectedResult.MenuDishCates[0].DishCategoryID, actualResult.MenuDishCates[0].DishCategoryID);
        }

        [Test]
        public void GetDetailMenuCateForSetting_ReturnsError_WhenNoDataAvailable()
        {
            // Arrange
            var subMenuCateID = 1;
            SubMenuCateVM resultData = null;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Mock dịch vụ trả về lỗi
            _mockMenuService
                .Setup(service => service.GetDetailMenuCateForSetting(subMenuCateID, out resultData))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetDetailMenuCateForSetting(subMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object);
        }

        [Test]
        public void GetDetailMenuCateForSetting_ReturnsError_WhenSubMenuCateIDIsInvalid()
        {
            // Arrange
            var invalidSubMenuCateID = -1;
            SubMenuCateVM resultData = null;
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Mock dịch vụ trả về lỗi
            _mockMenuService
                .Setup(service => service.GetDetailMenuCateForSetting(invalidSubMenuCateID, out resultData))
                .Returns(errorMessage);

            // Act
            var result = _controller.GetDetailMenuCateForSetting(invalidSubMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object);
        }

        [Test]
        public void UpdateSubMenuCategory_ReturnsOk_WhenDataIsValid()
        {
            // Arrange
            var input = new SubMenuCateUpdateVM
            {
                SubMenuCateID = 1,
                SubMenuCateName = "Updated SubMenu",
                MinValue = 0,
                MaxValue = 100,
                MenuDishCates = new List<MenuDishCateAddVM>
        {
            new MenuDishCateAddVM
            {
                DishCategoryID = 101,
                Quantity = 2,
                Ratio = 100
            }
        }
            };

            // Mock dịch vụ trả về chuỗi rỗng (tức là không có lỗi)
            _mockMenuService.Setup(service => service.UpdateSubMenuCategory(input))
                .Returns("");

            // Act
            var result = _controller.UpdateSubMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("Oke", result.Object);
        }

        [Test]
        public void UpdateSubMenuCategory_ReturnsError_WhenRatioIsInvalid()
        {
            // Arrange
            var input = new SubMenuCateUpdateVM
            {
                SubMenuCateID = 1,
                SubMenuCateName = "Invalid Ratio SubMenu",
                MinValue = 0,
                MaxValue = 100,
                MenuDishCates = new List<MenuDishCateAddVM>
        {
            new MenuDishCateAddVM
            {
                DishCategoryID = 101,
                Quantity = 2,
                Ratio = 50 // Tổng tỷ lệ không bằng 100
            }
        }
            };

            // Mock dịch vụ trả về lỗi liên quan đến tỷ lệ
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.UpdateSubMenuCategory(input))
                .Returns(errorMessage);

            // Act
            var result = _controller.UpdateSubMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object);
        }

        [Test]
        public void UpdateSubMenuCategory_ReturnsError_WhenMenuNameExists()
        {
            // Arrange
            var input = new SubMenuCateUpdateVM
            {
                SubMenuCateID = 1,
                SubMenuCateName = "Duplicate Name",
                MinValue = 0,
                MaxValue = 100,
                MenuDishCates = new List<MenuDishCateAddVM>
        {
            new MenuDishCateAddVM
            {
                DishCategoryID = 101,
                Quantity = 2,
                Ratio = 100
            }
        }
            };

            // Mock dịch vụ trả về lỗi tên loại menu đã tồn tại
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.UpdateSubMenuCategory(input))
                .Returns(errorMessage);

            // Act
            var result = _controller.UpdateSubMenuCategory(input) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object);
        }

        [Test]
        public void DeleteMenuCategory_ReturnsOk_WhenDeletionIsSuccessful()
        {
            // Arrange
            var menuCateID = 1; // ID của danh mục menu cần xóa

            // Mock dịch vụ trả về kết quả thành công (chuỗi rỗng, không có lỗi)
            _mockMenuService.Setup(service => service.DeleteMenuCategory(menuCateID))
                .Returns(""); // Trả về kết quả thành công

            // Act
            var result = _controller.DeleteMenuCategory(menuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("Oke", result.Object);
        }

        [Test]
        public void DeleteMenuCategory_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var menuCateID = 1; // ID của danh mục menu cần xóa

            // Mock dịch vụ trả về lỗi
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.DeleteMenuCategory(menuCateID))
                .Returns(errorMessage); // Trả về lỗi

            // Act
            var result = _controller.DeleteMenuCategory(menuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi đúng
        }

        [Test]
        public void DeleteMenuCategory_ReturnsError_WhenMenuCategoryNotFound()
        {
            // Arrange
            var menuCateID = 999; // ID của danh mục menu không tồn tại

            // Mock dịch vụ trả về lỗi (ví dụ: không tìm thấy danh mục)
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.DeleteMenuCategory(menuCateID))
                .Returns(errorMessage); // Trả về lỗi khi không tìm thấy danh mục menu

            // Act
            var result = _controller.DeleteMenuCategory(menuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi đúng
        }

        [Test]
        public void DeleteSubMenuCategory_ReturnsOk_WhenDeletionIsSuccessful()
        {
            // Arrange
            var subMenuCateID = 1; // ID của danh mục con cần xóa

            // Mock dịch vụ trả về kết quả thành công (chuỗi rỗng, không có lỗi)
            _mockMenuService.Setup(service => service.DeleteSubMenuCategory(subMenuCateID))
                .Returns(""); // Trả về kết quả thành công

            // Act
            var result = _controller.DeleteSubMenuCategory(subMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("Oke", result.Object);
        }

        [Test]
        public void DeleteSubMenuCategory_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var subMenuCateID = 1; // ID của danh mục con cần xóa

            // Mock dịch vụ trả về lỗi
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.DeleteSubMenuCategory(subMenuCateID))
                .Returns(errorMessage); // Trả về lỗi

            // Act
            var result = _controller.DeleteSubMenuCategory(subMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi đúng
        }

        [Test]
        public void DeleteSubMenuCategory_ReturnsError_WhenSubMenuCateIDIsInvalid()
        {
            // Arrange
            var subMenuCateID = 0; // SubMenuCateID không hợp lệ (giả sử 0 là ID không hợp lệ)

            // Mock dịch vụ trả về lỗi
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.DeleteSubMenuCategory(subMenuCateID))
                .Returns(errorMessage); // Trả về lỗi khi ID không hợp lệ

            // Act
            var result = _controller.DeleteSubMenuCategory(subMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi đúng
        }

        [Test]
        public void DeleteSubMenuCategory_ReturnsError_WhenSubMenuCateNotFound()
        {
            // Arrange
            var subMenuCateID = 999; // ID không tồn tại

            // Mock dịch vụ trả về lỗi (ví dụ: không tìm thấy danh mục con để xóa)
            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockMenuService.Setup(service => service.DeleteSubMenuCategory(subMenuCateID))
                .Returns(errorMessage); // Trả về lỗi khi không tìm thấy danh mục con

            // Act
            var result = _controller.DeleteSubMenuCategory(subMenuCateID) as Result;

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi đúng
        }
        [Test]
        public void ConfirmMenuOrder_ShouldReturn_OK_WhenServiceReturnsSuccess()
        {
            // Arrange
            var input = new ConfirmOrderVM
            {
                OrderID = "12345",
                IsCancel = false,
                Reason = null
            };

            // Giả lập userToken

            // Giả lập service trả về thành công (không có lỗi)
            _mockMenuService.Setup(x => x.ConfirmMenuOrder(It.IsAny<UserToken>(), input)).Returns(""); // Không có lỗi

            // Act
            var result = _controller.ConfirmMenuOrder(input) as Result;
            Console.WriteLine(result.Object);
            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra mã trạng thái là thành công
            Assert.AreEqual("OK", result.Object); // Kiểm tra thông báo là "OK"
        }
        [Test]
        public void ConfirmMenuOrder_ShouldReturn_Error_WhenServiceReturnsError()
        {
            // Arrange
            var input = new ConfirmOrderVM
            {
                OrderID = "12345",
                IsCancel = false,
                Reason = null
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về lỗi
            _mockMenuService.Setup(x => x.ConfirmMenuOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.ConfirmMenuOrder(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }
        [Test]
        public void ConfirmMenuOrder_ShouldReturn_Error_WhenOrderIDIsEmpty()
        {
            // Arrange
            var input = new ConfirmOrderVM
            {
                OrderID = "", // OrderID rỗng
                IsCancel = false,
                Reason = null
            };

            string errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Giả lập service trả về lỗi khi OrderID rỗng
            _mockMenuService.Setup(x => x.ConfirmMenuOrder(It.IsAny<UserToken>(), input)).Returns(errorMessage);

            // Act
            var result = _controller.ConfirmMenuOrder(input) as Result;

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Error, result.Status); // Mã trạng thái là lỗi
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

    }
}
