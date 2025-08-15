using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class FileControllerTest
    {
        private Mock<IFileService> _mockFileService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private FileController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockFileService = new Mock<IFileService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một userToken giả lập
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken; // Lưu trữ userToken trong Items
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            // Khởi tạo Controller
            _controller = new FileController(_mockFileService.Object);
        }

        [Test]
        public void UploadFile_ShouldReturnError_WhenFileIsNull()
        {
            // Arrange
            List<IFormFile> files = null;
            string expectedMessage = "File đầu vào null";

            // Act
            var result = _controller.UploadFile(files);

            // Output result for debugging
            Console.WriteLine(result?.Status);
            Console.WriteLine(result?.Object);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);
            Assert.AreEqual(expectedMessage, result.Object);
        }

        [Test]
        public void UploadFile_ShouldReturnSuccess_WhenUploadSucceeds()
        {
            // Arrange
            var fileMock = new Mock<IFormFile>();
            fileMock.Setup(f => f.FileName).Returns("testfile.jpg");
            var files = new List<IFormFile> { fileMock.Object };

            List<string> expectedUrls = new List<string> { "http://example.com/testfile.jpg" };

            _mockFileService
                .Setup(service => service.UploadListFileCloudinary(It.IsAny<List<IFormFile>>(), out It.Ref<List<string>>.IsAny))
                .Callback((List<IFormFile> f, out List<string> urls) =>
                {
                    urls = expectedUrls;
                })
                .Returns("");

            // Act
            var result = _controller.UploadFile(files);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual(expectedUrls, result.Object);
        }


        [Test]
        public void UploadFile_ShouldReturnError_WhenUploadFails()
        {
            // Arrange
            var fileMock = new Mock<IFormFile>();
            fileMock.Setup(f => f.FileName).Returns("testfile.jpg");
            var file = fileMock.Object;

            string uploadErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";

            _mockFileService
                .Setup(service => service.UploadFileCloudinary(It.IsAny<IFormFile>(), out It.Ref<string>.IsAny))
                .Returns(uploadErrorMessage);

            // Act
            var result = _controller.UploadFile(file);

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Check for Error status
            Assert.AreEqual(uploadErrorMessage, result.Object); // Verify the error message
        }


        [Test]
        public void UploadFile_ShouldReturnSuccess_WhenUploadSucceedss()
        {
            // Arrange
            var fileMock = new Mock<IFormFile>();
            fileMock.Setup(f => f.FileName).Returns("testfile.jpg");
            var file = fileMock.Object;

            string expectedUrl = "http://example.com/testfile.jpg";

            _mockFileService
                .Setup(service => service.UploadFileCloudinary(It.IsAny<IFormFile>(), out It.Ref<string>.IsAny))
                .Callback((IFormFile f, out string url) =>
                {
                    url = expectedUrl; // Simulate successful upload returning a URL
                })
                .Returns(""); // Simulate no error

            // Act
            var result = _controller.UploadFile(file);

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check for Ok status
            Assert.AreEqual(expectedUrl, result.Object); // Verify the URL returned
        }


    }
}
