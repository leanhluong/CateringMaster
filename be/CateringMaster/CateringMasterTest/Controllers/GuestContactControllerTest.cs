using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.GuestContactVM;
using CateringMaster_Web.ViewModels.JobPostingVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.VisualStudio.TestPlatform.CommunicationUtilities;
using Moq;
using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class GuestContactControllerTest
    {
        private Mock<IGuestContactService> _mockGuestContactService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private GuestContactController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockGuestContactService = new Mock<IGuestContactService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một UserToken giả

            // Thiết lập HttpContext với UserToken
            var httpContext = new DefaultHttpContext();
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            // Khởi tạo Controller với Mock của các dịch vụ
            _controller = new GuestContactController(_mockGuestContactService.Object, _mockHttpContextAccessor.Object);
        }



        [Test]
        public void InsertGuestContact_ShouldReturnSuccess_WhenValidDataIsProvided()
        {
            // Arrange
            var input = new CreateGuestContactVM
            {
                FullName = "John Doe",
                Email = "john.doe@example.com",
                PhoneNumber = "1234567890",
                Address = "123 Main St",
                Title = "Mr.",
                Content = "Inquiry about service"
            };
            string successMessage = "[MessageForUser] Create new Guest Contact successfull";

            // Mock the service method to return a successful result
            _mockGuestContactService.Setup(s => s.InsertGuestContact(input))
                .Returns(""); // No error message indicates success

            // Act
            var result = _controller.InsertGuestContact(input);

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Ensure the result status is OK
            Assert.AreEqual(successMessage, result.Object); // Ensure the success message is returned
        }

        [Test]
        public void InsertGuestContact_ShouldReturnError_WhenInvalidDataIsProvided()
        {
            // Arrange
            var input = new CreateGuestContactVM
            {
                FullName = "John Doe",
                Email = "invalid-email", // Invalid email format
                PhoneNumber = "12345",   // Invalid phone number format (too short)
                Address = "123 Main St",
                Title = "Mr.",
                Content = "Inquiry about service"
            };
            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Expected error message

            // Mock the service method to return an error if invalid data is provided
            _mockGuestContactService.Setup(s => s.InsertGuestContact(input))
                .Returns(expectedErrorMessage); // Simulating validation failure for invalid email

            // Act
            var result = _controller.InsertGuestContact(input);
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);
            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status); // Ensure the result status is Error
            Assert.AreEqual(expectedErrorMessage, result.Object); // Ensure the correct error message is returned
        }

        [Test]
        public void ListGuest_ShouldReturnSuccess_WhenValidDataIsProvided()
        {
            // Arrange
            var textSearch = "John";
            var currentPage = 1;
            var pageSize = 10;
            var status = 1;

            var expectedGuests = new List<ListGuestVM>
             {
                new ListGuestVM
                {
                    GuestContactID = "123",
                    FullName = "John Doe",
                    Email = "john.doe@example.com",
                    PhoneNumber = "1234567890",
                    Address = "123 Main St",
                    Title = "Mr.",
                    Content = "Inquiry about service",
                    Note = "Note 1",
                    Status = 1
                }
            };

            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = 1;
            expectedResult.User = expectedGuests;


            // Mock the service method to return successful data
            _mockGuestContactService.Setup(s => s.ListGuest(textSearch, pageSize, currentPage, status, out It.Ref<dynamic>.IsAny))
                .Returns(""); // Empty string indicates success

            // Act
            var result = _controller.ListGuest(textSearch, currentPage, pageSize, status);

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Ensure the result status is OK
        }

        [Test]
        public void ListGuest_ShouldReturnError_WhenServiceThrowsError()
        {
            // Arrange
            var textSearch = "John";
            var currentPage = 1;
            var pageSize = 10;
            var status = 1;

            var errorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Expected error message

            // Mock dịch vụ để ném lỗi
            _mockGuestContactService.Setup(s => s.ListGuest(textSearch, pageSize, currentPage, status, out It.Ref<dynamic>.IsAny))
                .Returns(errorMessage); // Trả về thông báo lỗi

            // Act
            var result = _controller.ListGuest(textSearch, currentPage, pageSize, status);

            // Assert
            Assert.IsNotNull(result); // Đảm bảo kết quả không null
            Assert.AreEqual(errorMessage, result.Object); // Kiểm tra thông báo lỗi
        }


        [Test]
        public void ConfirmContract_ShouldReturnSuccess_WhenValidDataIsProvided()
        {
            // Arrange
            string guestContactID = "valid-id";  // Example valid GuestContactID
            var guest = new ConfirmGuestVm
            {
                GuestContactID = guestContactID,
                Status = 1,  // Valid confirmation flag
                Note = "Confirmed by system"  // Optional note
            };

            string expectedMessage = "update success";  // Expected message on success

            // Mock the service method to return success (no error message)
            _mockGuestContactService.Setup(s => s.ConfirmGuest(guestContactID, guest))
                .Returns("");  // No error means success

            // Act
            var result = _controller.ConfirmContract(guestContactID, guest);  // Call the controller method

            // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status);  // Expect Ok status for valid data
            Assert.AreEqual(expectedMessage, result.Object);  // Ensure the success message is returned
        }

        [Test]
        public void ConfirmContract_ShouldReturnError_WhenServiceReturnsError()
        {
            // Arrange
            string guestContactID = "invalid-id";  // Example invalid GuestContactID
            var guest = new ConfirmGuestVm
            {
                GuestContactID = guestContactID,
                Status = 1,  // Valid confirmation flag
                Note = "Error scenario"  // Optional note to describe error situation
            };

            string expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Expected error message

            // Mock the service method to return an error message
            _mockGuestContactService.Setup(s => s.ConfirmGuest(guestContactID, guest))
                .Returns(expectedErrorMessage);  // Simulating an error response from the service

            // Act
            var result = _controller.ConfirmContract(guestContactID, guest);  // Call the controller method
            Console.WriteLine(result?.Status);   // Kết quả mong đợi: Ok
            Console.WriteLine(result?.Object);   // Kết quả mong đợi: thông điệp thành công
                                                 // Assert
            Assert.IsNotNull(result);  // Ensure the result is not null
            Assert.AreEqual(Result.Error, result.Status);  // Expect Error status for invalid data
            Assert.AreEqual(expectedErrorMessage, result.Object);  // Ensure the error message is returned
        }

        [Test]
        public void InsertGuestJob_ShouldReturnSuccess_WhenValidDataIsProvided()
        {
            // Arrange
            var jobPostingID = "job123";
            var input = new CreateGuestJobVM
            {
                FullName = "John Doe",
                PhoneNumber = "1234567890",
                Birthday = new DateTime(1990, 1, 1),
                Email = "john.doe@example.com",
                IsAccept = true,
                File = "resume.pdf"
            };

            // Mock dịch vụ để trả về kết quả thành công
            _mockGuestContactService.Setup(s => s.InsertGuestJob(jobPostingID, input)).Returns("");

            // Act
            var result = _controller.InsertGuestJob(jobPostingID, input);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái trả về là OK
            Assert.AreEqual("[MessageForUser] Create new Guest job successfull", result.Object); // Kiểm tra thông báo
        }


        [Test]
        public void InsertGuestJob_ShouldReturnError_WhenEmailOrPhoneExists()
        {
            // Arrange
            var jobPostingID = "job123";
            var input = new CreateGuestJobVM
            {
                FullName = "John Doe",
                PhoneNumber = "1234567890",
                Birthday = new DateTime(1990, 1, 1),
                Email = "john.doe@example.com",
                IsAccept = true,
                File = "resume.pdf"
            };
            var ErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Expected error message

            // Mock dịch vụ để giả lập việc tồn tại email/phone trong hệ thống
            _mockGuestContactService.Setup(s => s.InsertGuestJob(jobPostingID, input)).Returns(ErrorMessage);

            // Act
            var result = _controller.InsertGuestJob(jobPostingID, input);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(ErrorMessage, result.Object); // Kiểm tra thông báo lỗi
        }


        [Test]
        public void ListGuestJob_ShouldReturnSuccess_WhenValidDataIsProvided()
        {
            // Arrange
            var textSearch = "John";  // Tìm kiếm ứng viên có tên "John"
            var jobPostingID = "job001";  // ID công việc Software Engineer
            var currentPage = 1;  // Trang hiện tại
            var pageSize = 10;  // Kích thước trang
            var status = 1;  // Trạng thái ứng viên là đã ứng tuyển

            // Dữ liệu giả lập cho danh sách công việc (JobPostings)
            var jobPostings = new List<ListJobPostingForMaVM>
            {
                new ListJobPostingForMaVM
                {
                    JobPostingID = "job001",
                    Title = "Software Engineer",
                    Department = "IT",
                    NumberOfVacancies = 5,
                    JobDescription = "Develop and maintain software applications.",
                    JobRequirements = "Bachelor's degree in Computer Science, 3+ years of experience.",
                    SalaryRange = "$70,000 - $90,000",
                    Location = "New York",
                    EmploymentType = "Full-time",
                    PublishDate = new DateTime(2023, 10, 1),
                    CreatedDate = new DateTime(2023, 9, 15),
                    UpdatedDate = new DateTime(2023, 10, 5),
                    CreatedBy = "HR Department",
                    Url = "http://example.com/job001",
                    IsPublic = true
                }
            };

            // Dữ liệu giả lập cho danh sách ứng viên (GuestJobs)
            var guestJobs = new List<ListGuestJobVM>
            {
                new ListGuestJobVM
                {
                    GuestContactID = "guest001",
                    TitleJob = "Software Engineer",
                    FullName = "John Doe",
                    Email = "john.doe@example.com",
                    PhoneNumber = "1234567890",
                    Address = "123 Main St, New York",
                    Title = "Mr.",
                    Content = "Looking for a challenging role in software development.",
                    Note = "Great candidate with strong experience in C# and .NET.",
                    Status = 1,  // 1: Đã ứng tuyển
                    File = "resume_john.pdf",
                    Birthday = new DateTime(1990, 1, 1),
                },
                new ListGuestJobVM
                {
                    GuestContactID = "guest002",
                    TitleJob = "Software Engineer",
                    FullName = "Jane Smith",
                    Email = "jane.smith@example.com",
                    PhoneNumber = "0987654321",
                    Address = "456 Oak St, New York",
                    Title = "Ms.",
                    Content = "Looking for a software engineering role with room for growth.",
                    Note = "Experienced in Java and cloud technologies.",
                    Status = 1,  // 1: Đã ứng tuyển
                    File = "resume_jane.pdf",
                    Birthday = new DateTime(1992, 5, 15),
                }
            };

            // Dữ liệu mong muốn trả về từ mock service
            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = guestJobs.Count;
            expectedResult.guestJob = guestJobs;

            // Mock dịch vụ để giả lập việc trả về dữ liệu hợp lệ
            _mockGuestContactService.Setup(s => s.ListGuestJob(textSearch, jobPostingID, pageSize, currentPage, status, out It.Ref<dynamic>.IsAny))
                .Callback((string ts, string jpid, int ps, int cp, int st, out dynamic result) =>
                {
                    result = expectedResult;  // Gán kết quả vào result
                })
                .Returns("");  // Trả về chuỗi rỗng khi thành công

            // Act: Gọi API
            var result = _controller.ListGuestJob(textSearch, jobPostingID, currentPage, pageSize, status);

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo rằng kết quả trả về không null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là Ok
            Assert.AreEqual(guestJobs.Count, result.Object.Total);  // Kiểm tra tổng số ứng viên trong kết quả
            Assert.AreEqual(guestJobs[0].GuestContactID, result.Object.guestJob[0].GuestContactID);  // Kiểm tra ứng viên đầu tiên
            Assert.AreEqual(guestJobs[1].FullName, result.Object.guestJob[1].FullName);  // Kiểm tra tên ứng viên thứ hai
        }

        [Test]
        public void ListGuestJob_ShouldReturnError_WhenNoDataFound()
        {
            // Arrange
            var textSearch = "NonExistentName";  // Tìm kiếm ứng viên không tồn tại
            var jobPostingID = "job001";  // ID công việc
            var currentPage = 1;
            var pageSize = 10;
            var status = 1;  // Trạng thái đã ứng tuyển

            // Dữ liệu giả lập cho kết quả không có ứng viên
            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = 0;
            expectedResult.guestJob = new List<ListGuestJobVM>();  // Không có ứng viên

            // Mock dịch vụ trả về không có ứng viên
            _mockGuestContactService.Setup(s => s.ListGuestJob(textSearch, jobPostingID, pageSize, currentPage, status, out It.Ref<dynamic>.IsAny))
                .Callback((string ts, string jpid, int ps, int cp, int st, out dynamic result) =>
                {
                    result = expectedResult;  // Gán kết quả là không có ứng viên
                })
                .Returns("");  // Trả về chuỗi rỗng khi thành công

            // Act
            var result = _controller.ListGuestJob(textSearch, jobPostingID, currentPage, pageSize, status);

            // Assert
            Assert.IsNotNull(result);  // Đảm bảo kết quả không phải null
            Assert.AreEqual(Result.Ok, result.Status);  // Kiểm tra trạng thái trả về là Ok
            Assert.AreEqual(0, result.Object.Total);  // Kiểm tra tổng số ứng viên là 0
        }

        [Test]
        public void ListGuestJob_ShouldReturnError_WhenInvalidSearchTerm()
        {
            // Arrange
            var textSearch = "InvalidName";  // Tìm kiếm ứng viên không tồn tại
            var jobPostingID = "job001";
            var currentPage = 1;
            var pageSize = 10;
            var status = 1;

            // Dữ liệu giả lập cho kết quả không có ứng viên
            dynamic expectedResult = new ExpandoObject();
            expectedResult.Total = 0;
            expectedResult.guestJob = new List<ListGuestJobVM>();  // Không có ứng viên khớp

            // Mock dịch vụ trả về không có ứng viên
            _mockGuestContactService.Setup(s => s.ListGuestJob(textSearch, jobPostingID, pageSize, currentPage, status, out It.Ref<dynamic>.IsAny))
                .Callback((string ts, string jpid, int ps, int cp, int st, out dynamic result) =>
                {
                    result = expectedResult;
                })
                .Returns("");  // Trả về chuỗi rỗng khi thành công

            // Act
            var result = _controller.ListGuestJob(textSearch, jobPostingID, currentPage, pageSize, status);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Ok, result.Status);
            Assert.AreEqual(0, result.Object.Total);  // Không có ứng viên
        }


        [Test]
        public void ListGuestJob_ShouldReturnError_WhenServiceFails()
        {
            // Arrange
            var textSearch = "John";
            var jobPostingID = "job001";
            var currentPage = 1;
            var pageSize = 10;
            var status = 1;
            var ErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]";  // Expected error message

            // Mock dịch vụ trả về lỗi
            _mockGuestContactService.Setup(s => s.ListGuestJob(textSearch, jobPostingID, pageSize, currentPage, status, out It.Ref<dynamic>.IsAny))
                .Returns(ErrorMessage);  // Lỗi từ dịch vụ

            // Act
            var result = _controller.ListGuestJob(textSearch, jobPostingID, currentPage, pageSize, status);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(Result.Error, result.Status);  // Kiểm tra trạng thái trả về là Error
            Assert.AreEqual(ErrorMessage, result.Object);  // Kiểm tra thông báo lỗi
        }
    }
}
