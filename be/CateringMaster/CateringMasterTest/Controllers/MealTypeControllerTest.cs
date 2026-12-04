using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.MealTypeVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Moq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class MealTypeControllerTest
    {
        private Mock<IMealTypeService> _mockMealTypeService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private MealTypeController _controller;

        [SetUp]
        public void Setup()
        {
            _mockMealTypeService = new Mock<IMealTypeService>();

            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            var userToken = new UserToken { UserID = Guid.NewGuid() };
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            _controller = new MealTypeController(_mockMealTypeService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void ListMealType_ReturnsSuccess_WhenServiceSucceeds()
        {
            // Arrange
            var mealTypeList = new List<MealTypeVM>
            {
                new MealTypeVM
                {
                    MealTypeID = 1,
                    Name = "Breakfast",
                    Description = "Morning meal",
                    Note = "No special notes",
                    TimeBegin = "07:00",
                    TimeEnd = "09:00"
                },
                new MealTypeVM
                {
                    MealTypeID = 2,
                    Name = "Lunch",
                    Description = "Midday meal",
                    Note = "Vegetarian options available",
                    TimeBegin = "12:00",
                    TimeEnd = "14:00"
                }
            };

            // Mock the service method to return a list of MealTypeVM and simulate success
            _mockMealTypeService
                .Setup(service => service.ListMealType(out mealTypeList))
                .Returns(""); // Empty string means success (no error)

            // Act
            var result = _controller.ListMealType() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is OK
            Assert.IsInstanceOf<List<MealTypeVM>>(result.Object); // Ensure the result object is of the correct type
            var resultList = result.Object as List<MealTypeVM>;
            Assert.IsNotNull(resultList); // Ensure the list is not null
            Assert.AreEqual(mealTypeList.Count, resultList.Count); // Ensure the lists match in size
            Assert.AreEqual(mealTypeList[0].MealTypeID, resultList[0].MealTypeID); // Compare MealTypeID
        }

        [Test]
        public void ListMealType_ReturnsEmptyList_WhenNoDataIsFound()
        {
            // Arrange
            var emptyMealTypeList = new List<MealTypeVM>();

            // Mock the service method to return an empty list (no data)
            _mockMealTypeService
                .Setup(service => service.ListMealType(out emptyMealTypeList))
                .Returns(""); // Empty string means success with no data (no error)

            // Act
            var result = _controller.ListMealType() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Ensure the result status is OK
            Assert.IsInstanceOf<List<MealTypeVM>>(result.Object); // Ensure the result object is of the correct type
            var resultList = result.Object as List<MealTypeVM>;
            Assert.IsNotNull(resultList); // Ensure the list is not null
            Assert.AreEqual(0, resultList.Count); // Ensure the list is empty
        }


    }
}