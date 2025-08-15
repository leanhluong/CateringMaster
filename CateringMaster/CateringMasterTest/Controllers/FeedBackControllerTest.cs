using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.FeedBackVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.VisualStudio.TestPlatform.CommunicationUtilities;
using Moq;
using System;
using System.Collections.Generic;
using System.Drawing.Printing;
using System.Dynamic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    [TestFixture]
    public class FeedBackControllerTest
    {
        private Mock<IFeedbackService> _mockFeedbackService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private FeedBackController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockFeedbackService = new Mock<IFeedbackService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một HttpContext giả lập với ClaimsPrincipal
            var userClaims = new ClaimsPrincipal(new ClaimsIdentity(new Claim[]
            {
            new Claim(ClaimTypes.Name, "TestUser"),  // Giả lập tên người dùng
            new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString())  // Giả lập UserID (dùng làm "NameIdentifier")
            }, "mock"));

            var httpContext = new DefaultHttpContext();
            httpContext.User = userClaims;  // Gán ClaimsPrincipal vào httpContext.User

            // Thiết lập mock để trả về HttpContext giả lập
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            // Khởi tạo Controller với các mock service
            _controller = new FeedBackController(_mockFeedbackService.Object, _mockHttpContextAccessor.Object);
        }
        [Test]
        public void InsertFeedBack_ValidInput_ReturnsSuccess()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() };
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;

            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            var input = new CreateFeedBackVM
            {
                Title = "Test Feedback",
                Content = "Test Content",
                File = null
            };

            _mockFeedbackService
                .Setup(s => s.InsertFeedBack(It.IsAny<UserToken>(), It.IsAny<CreateFeedBackVM>()))
                .Returns(""); // Giả lập kết quả thành công

            // Act
            var result = _controller.InsertContract(input) as Result;
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual("[MessageForUser] Create new feedback successfull", result.Object);
        }

        [Test]
        public void InsertFeedBack_InvalidInput_ReturnsError()
        {
            // Arrange
            var userToken = new UserToken { UserID = Guid.NewGuid() };
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;

            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            var input = new CreateFeedBackVM
            {
                Title = "", // Invalid: Title is required but empty
                Content = "", // Invalid: Content is required but empty
                File = null
            };

            // Simulate validation failure in the service
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockFeedbackService
                .Setup(s => s.InsertFeedBack(It.IsAny<UserToken>(), It.IsAny<CreateFeedBackVM>()))
                .Returns(errorMessage); // Simulate service returning an error message

            // Act
            var result = _controller.InsertContract(input) as Result;

            // Output for debugging
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: "Title and Content are required."

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check that the status is Error
            Assert.AreEqual(errorMessage, result.Object); // Verify the error message
        }




        [Test]
        public void ListFeedback_ShouldReturnOk_WhenValidDataIsReturned()
        {
            // Arrange
            var textSearch = "";
            var feedbackId = "";
            var status = 1;
            var pageSize = 10;
            var currentPage = 1;
            dynamic expectedFeedback = new ExpandoObject();
            expectedFeedback.Total = 1;
            expectedFeedback.customers = new List<ListFeedBackVM>
            {
                new ListFeedBackVM
                {
                    FeedbackID = "123",
                    Title = "Test Feedback",
                    Content = "Content of feedback",
                    CompanyName = "Test Company",
                    FullName = "John Doe",
                    Email = "john.doe@example.com",
                    CreatedDate = DateTime.Now,
                    ProcessNote = "Process note",
                    Status = 1
                }
            };

            // Set up the mock to return expected data
            _mockFeedbackService.Setup(s => s.ListFeedBack(textSearch, feedbackId, status, pageSize, currentPage, out expectedFeedback))
                .Returns("");

            // Act
            var result = _controller.ListFeedback(textSearch, feedbackId, status, pageSize, currentPage);
            Console.WriteLine(result?.Status);   // Check the status
            Console.WriteLine(result?.Object);   // Check the result object

            // Assert: Checking if the result is of type Result and if it's a success
            Assert.That(result, Is.InstanceOf<CommonLBR.BaseCommon.Result>());
            Assert.That(result.Object, Is.Not.Null);      // Ensure the result object is not null
        }

        [Test]
        public void ListFeedback_ShouldReturnError_WhenServiceReturnsError()
        {
            // Arrange
            var textSearch = "";
            var feedbackId = "";
            var status = 1;
            var pageSize = 10;
            var currentPage = 1;
            dynamic expectedFeedback = new ExpandoObject();
            expectedFeedback.Total = 0; // Indicating no feedback is found in the invalid scenario
            expectedFeedback.customers = new List<ListFeedBackVM>(); // Empty list of feedbacks

            // Set up the mock to return an error message
            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";
            _mockFeedbackService.Setup(s => s.ListFeedBack(textSearch, feedbackId, status, pageSize, currentPage, out expectedFeedback))
                .Returns(errorMessage);

            // Act
            var result = _controller.ListFeedback(textSearch, feedbackId, status, pageSize, currentPage);
            Console.WriteLine(result?.Status);   // Check the status code of the result
            Console.WriteLine(result?.Object);   // Check the result object (should be the error message)

            // Assert: Checking if the result is an error type (this could be a failure Result object)
            Assert.That(result, Is.InstanceOf<CommonLBR.BaseCommon.Result>());
            Assert.That(result.Object, Is.EqualTo(errorMessage)); // Ensure the error message is returned
        }



        [Test]
        public void ProcessNote_ShouldReturnOk_WhenValidDataIsProcessed()
        {
            // Arrange
            string feedbackID = "123";  // Sample FeedbackID
            var processNoteVM = new ProcessNoteVM
            {
                ProcessNote = "Test Process Note"
            };

            string expectedMessage = "update success";

            // Set up the mock for the ProcessNote service method
            _mockFeedbackService.Setup(s => s.ProcessNote(feedbackID, processNoteVM))
                .Returns("");  // Return empty string to indicate success

            // Act
            var result = _controller.ProcessNote(feedbackID, processNoteVM);

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là OK
            Assert.AreEqual(expectedMessage, result.Object); // Kiểm tra thông điệp trả về là thông điệp mong đợi
        }

        [Test]
        public void ProcessNote_ShouldReturnError_WhenErrorOccurs()
        {
            // Arrange
            string feedbackID = "123";  // Sample FeedbackID
            var processNoteVM = new ProcessNoteVM
            {
                ProcessNote = "Test Process Note"
            };
            string expectedMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            // Set up the mock for the ProcessNote service method to return an error message
            _mockFeedbackService.Setup(s => s.ProcessNote(feedbackID, processNoteVM))
                .Returns(expectedMessage);

            // Act
            var result = _controller.ProcessNote(feedbackID, processNoteVM);
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
                                                 // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(expectedMessage, result.Object); // Kiểm tra thông điệp trả về là thông điệp mong đợi
        }

        [Test]
        public void DeleteFeedback_ShouldReturnOk_WhenValidFeedbackIDIsProvided()
        {
            // Arrange
            string feedbackID = "123";  // Sample FeedbackID

            // Set up the mock for the DeleteFeedback service method to return an empty string (indicating success)
            _mockFeedbackService.Setup(s => s.DeleteFeedback(feedbackID))
                .Returns("");  // Return empty string to indicate success
            string expectedMessage = "update success";

            // Act
            var result = _controller.DeleteFeedback(feedbackID);
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
                                                 // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là OK
            Assert.AreEqual(expectedMessage, result.Object); // Kiểm tra thông điệp trả về là thông điệp mong đợ
        }

        [Test]
        public void DeleteFeedback_ShouldReturnError_WhenErrorOccurs()
        {
            // Arrange
            string feedbackID = "123";  // Sample FeedbackID

            // Set up the mock for the DeleteFeedback service method to return an error message
            _mockFeedbackService.Setup(s => s.DeleteFeedback(feedbackID))
                .Returns("Error occurred");
            string expectedMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";


            // Act
            var result = _controller.DeleteFeedback(feedbackID);
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
                                                 // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual(expectedMessage, result.Object); // Kiểm tra thông điệp trả về là thông điệp mong đợ
        }
        [Test]
        public void ListFeedBackForCus_ReturnsFeedback_WhenSuccessful()
        {
            // Arrange
            var expectedFeedback = new List<ListFeedBackForCusVM>
        {
            new ListFeedBackForCusVM
            {
                FeedbackID = "1",
                Title = "Test Feedback 1",
                Content = "Content of feedback 1",
                CreatedDate = DateTime.Now,
                ProcessNote = "Processed",
                Files = new List<string> { "file1.jpg", "file2.jpg" },
                Status = 1
            },
            new ListFeedBackForCusVM
            {
                FeedbackID = "2",
                Title = "Test Feedback 2",
                Content = "Content of feedback 2",
                CreatedDate = DateTime.Now,
                ProcessNote = "Processed",
                Files = new List<string> { "file3.jpg", "file4.jpg" },
                Status = 1
            }
        };

            var mockResult = new ExpandoObject();

            // Mô phỏng phương thức ListFeedBackForCust
            _mockFeedbackService.Setup(service => service.ListFeedBackForCus(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<int>(), It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<object>.IsAny))
                .Returns("");

            // Act
            var result = _controller.ListFeedBackForCus("test", "1", 1, 10, 1);
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual("", result.Object); // Kiểm tra thông điệp trả về là thông điệp mong đợ

        }

        [Test]
        public void ListFeedBackForCus_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var errorMessage = "An error occurred while retrieving feedback data.";

            // Mô phỏng khi có lỗi xảy ra
            _mockFeedbackService.Setup(service => service.ListFeedBackForCus(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<int>(), It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<object>.IsAny))
                .Returns(errorMessage);

            // Act
            var result = _controller.ListFeedBackForCus("test", "1", 1, 10, 1);

            // Assert
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái là Error
            Assert.AreEqual("", result.Object); // Kiểm tra thông điệp trả về là thông điệp mong đợ
        }
    }
}
