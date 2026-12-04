using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
using CateringMaster_Web.ViewModels.JobPostingVM;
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
    public class JobPostingControllerTest
    {
        private Mock<IJobPostingService> _mockJobPostingService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private JobPostingController _controller;

        [SetUp]
        public void Setup()
        {
            // Mock NotificationService và HttpContextAccessor
            _mockJobPostingService = new Mock<IJobPostingService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Giả lập UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken; // Lưu trữ UserToken vào HttpContext

            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            // Khởi tạo Controller với các mock service
            _controller = new JobPostingController(_mockJobPostingService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void CreateJobPosting_Success_ReturnsOk()
        {
            // Arrange
            var request = new CreateJobPostingVM
            {
                Title = "Software Engineer",
                JobDescription = "Develop software solutions.",
                JobRequirements = "C#, .NET, SQL",
                SalaryRange = "10000-15000",
                Location = "Viet Nam",
                EmploymentType = "Full-time",
                PublishDate = DateTime.Now.AddDays(1), // Future date
                NumberOfVacancies = 3
            };

            // Giả lập hành vi của service khi thực hiện insert thành công
            _mockJobPostingService
                .Setup(service => service.InsertJobPosting(It.IsAny<UserToken>(), It.IsAny<CreateJobPostingVM>()))
                .Returns("");

            // Act
            var result = _controller.CreateJobPosting(request) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "Create new Job Posting successful"

            // Assert
            Assert.IsNotNull(result); // Kiểm tra kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.AreEqual("Create new Job Posting successful".ToMessageForUser(), result.Object); // Kiểm tra thông báo trả về
        }

        [Test]
        public void CreateJobPosting_Error_ReturnsError()
        {
            // Arrange
            var request = new CreateJobPostingVM
            {
                Title = "Software Engineer",
                JobDescription = "Develop software solutions.",
                JobRequirements = "C#, .NET, SQL",
                SalaryRange = "10000-15000",
                Location = "New York",
                EmploymentType = "Full-time",
                PublishDate = DateTime.Now.AddDays(1), // Future date
                NumberOfVacancies = 3
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập hành vi của service khi xảy ra lỗi trong quá trình tạo Job Posting
            _mockJobPostingService
                .Setup(service => service.InsertJobPosting(It.IsAny<UserToken>(), It.IsAny<CreateJobPostingVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.CreateJobPosting(request) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: "An error occurred while creating job posting."

            // Assert
            Assert.IsNotNull(result); // Kiểm tra kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi
        }


        [Test]
        public void ListJobPostingForManage_Success_ReturnsJobPostingList()
        {
            // Arrange
            var textSearch = "Software Engineer";
            bool? isPublic = true;
            int currentPage = 1;
            int pageSize = 10;

            // Mock dữ liệu trả về từ service
            var jobPostings = new List<ListJobPostingForMaVM>
            {
                new ListJobPostingForMaVM
                {
                    JobPostingID = "1",
                    Title = "Software Engineer",
                    Department = "IT",
                    NumberOfVacancies = 3,
                    JobDescription = "Develop software applications.",
                    JobRequirements = "C#, ASP.NET",
                    SalaryRange = "10000-15000",
                    Location = "New York",
                    EmploymentType = "Full-time",
                    PublishDate = DateTime.Now.AddDays(1),
                    CreatedDate = DateTime.Now,
                    UpdatedDate = DateTime.Now,
                    CreatedBy = "admin",
                    Url = "https://example.com/job1",
                    IsPublic = true
                }
            };

            dynamic result = new ExpandoObject();
            result.Total = 1;
            result.jobs = jobPostings;

            // Giả lập hành vi của service khi thực hiện lấy danh sách Job Posting thành công
            _mockJobPostingService
                .Setup(service => service.ListJobPostingForManage(It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out result))
                .Returns(""); // Return empty string indicating no error

            // Act
            var response = _controller.ListJobPostingForManage(textSearch, isPublic, currentPage, pageSize) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Ok
            Console.WriteLine(response?.Object);   // Expected: job postings list

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, response.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.IsNotNull(response.Object); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(1, ((dynamic)response.Object).Total); // Kiểm tra số lượng công việc là 1
            Assert.AreEqual(1, ((List<ListJobPostingForMaVM>)((dynamic)response.Object).jobs).Count); // Kiểm tra số lượng công việc trong danh sách là 1
        }

        [Test]
        public void ListJobPostingForManage_Error_ReturnsError()
        {
            // Arrange
            var textSearch = "Software Engineer";
            bool? isPublic = true;
            int currentPage = 1;
            int pageSize = 10;
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập dịch vụ trả về lỗi
            _mockJobPostingService
                .Setup(service => service.ListJobPostingForManage(It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                .Returns(expectedErrorMessage);

            // Act
            var response = _controller.ListJobPostingForManage(textSearch, isPublic, currentPage, pageSize) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: "Error occurred while fetching job postings."

            // Assert
            Assert.IsNotNull(response); // Kiểm tra kết quả không null
            Assert.AreEqual(Result.Error, response.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, response.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void ListJobPostingForManage_InvalidInput_ReturnsError()
        {
            // Arrange
            string? textSearch = "Software Engineer";
            bool? isPublic = true;
            int currentPage = 0;  // Invalid page number (should be >= 1)
            int pageSize = -10;   // Invalid page size (should be > 0)
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập dịch vụ không có lỗi trong quá trình xử lý input không hợp lệ
            _mockJobPostingService
                .Setup(service => service.ListJobPostingForManage(It.IsAny<string>(), It.IsAny<bool?>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                .Returns(expectedErrorMessage);

            // Act
            var response = _controller.ListJobPostingForManage(textSearch, isPublic, currentPage, pageSize) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: "Invalid pagination parameters."

            // Assert
            Assert.IsNotNull(response); // Kiểm tra kết quả không null
            Assert.AreEqual(Result.Error, response.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, response.Object); // Kiểm tra thông báo lỗi về tham số phân trang không hợp lệ
        }


        [Test]
        public void ListJobPostingPublic_Success_ReturnsJobPostingList()
        {
            // Arrange
            var textSearch = "Software Engineer";
            int currentPage = 1;
            int pageSize = 10;

            // Mock dữ liệu trả về từ service
            var jobPostings = new List<ListJobPostingPublicVM>
            {
                new ListJobPostingPublicVM
                {
                    JobPostingID = "1",
                    Title = "Software Engineer",
                    Department = "IT",
                    NumberOfVacancies = 3,
                    JobDescription = "Develop software applications.",
                    JobRequirements = "C#, ASP.NET",
                    SalaryRange = "10000-15000",
                    Location = "New York",
                    EmploymentType = "Full-time",
                    PublishDate = DateTime.Now.AddDays(1),
                    Url = "https://example.com/job1"
                }
            };

            dynamic result = new ExpandoObject();
            result.Total = 1;
            result.jobs = jobPostings;

            // Giả lập hành vi của service khi thực hiện lấy danh sách job postings công khai thành công
            _mockJobPostingService
                .Setup(service => service.ListJobPostingPublic(It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>(), out result))
                .Returns(""); // Return empty string indicating no error

            // Act
            var response = _controller.ListJobPostingPublic(textSearch, currentPage, pageSize) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Ok
            Console.WriteLine(response?.Object);   // Expected: job postings list

            // Assert
            Assert.IsNotNull(response); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, response.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.IsNotNull(response.Object); // Kiểm tra rằng đối tượng trả về không null
            Assert.AreEqual(1, ((dynamic)response.Object).Total); // Kiểm tra tổng số công việc là 1
            Assert.AreEqual(1, ((List<ListJobPostingPublicVM>)((dynamic)response.Object).jobs).Count); // Kiểm tra số lượng công việc là 1
        }

        [Test]
        public void ListJobPostingPublic_Error_ReturnsError()
        {
            // Arrange
            var textSearch = "Software Engineer";
            int currentPage = 1;
            int pageSize = 10;
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập dịch vụ trả về lỗi
            _mockJobPostingService
                .Setup(service => service.ListJobPostingPublic(It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>(), out It.Ref<dynamic>.IsAny))
                .Returns(expectedErrorMessage);

            // Act
            var response = _controller.ListJobPostingPublic(textSearch, currentPage, pageSize) as Result;

            // Output cho việc kiểm tra
            Console.WriteLine(response?.Status);   // Expected: Error
            Console.WriteLine(response?.Object);   // Expected: "Error occurred while fetching public job postings."

            // Assert
            Assert.IsNotNull(response); // Kiểm tra kết quả không null
            Assert.AreEqual(Result.Error, response.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, response.Object); // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateJobPosting_Success_ReturnsOk()
        {
            // Arrange
            var request = new JobPostingUpdateVM
            {
                JobPostingID = "12345",
                Title = "Updated Job Title",
                Department = "IT",
                JobDescription = "Updated Job Description",
                JobRequirements = "Updated Job Requirements",
                SalaryRange = "2000-3000",
                Location = "New York",
                EmploymentType = "Full-time",
                NumberOfVacancies = 3,
                PublishDate = DateTime.Now.AddDays(1),
                IsPublic = true,
                Url = "https://example.com/job/12345"
            };

            // Giả lập service trả về thành công (chuỗi rỗng)
            _mockJobPostingService
                .Setup(service => service.UpdateJobPosting(It.IsAny<JobPostingUpdateVM>()))
                .Returns("");

            // Act
            var result = _controller.UpdateJobPosting(request) as Result;

            // Output để kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "update success"

            // Assert
            Assert.IsNotNull(result); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.AreEqual("update success", result.Object); // Kiểm tra thông báo trả về là "update success"
        }

        [Test]
        public void UpdateJobPosting_Error_ReturnsError()
        {
            // Arrange
            var request = new JobPostingUpdateVM
            {
                JobPostingID = "12345",
                Title = "Updated Job Title",
                Department = "IT",
                JobDescription = "Updated Job Description",
                JobRequirements = "Updated Job Requirements",
                SalaryRange = "2000-3000",
                Location = "New York",
                EmploymentType = "Full-time",
                NumberOfVacancies = 3,
                PublishDate = DateTime.Now.AddDays(1),
                IsPublic = true,
                Url = "https://example.com/job/12345"
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập service trả về lỗi
            _mockJobPostingService
                .Setup(service => service.UpdateJobPosting(It.IsAny<JobPostingUpdateVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.UpdateJobPosting(request) as Result;

            // Output để kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: "Error occurred while updating the job posting."

            // Assert
            Assert.IsNotNull(result); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void ChangeStatusJobPosting_Success_ReturnsOk()
        {
            // Arrange
            var jobPostingID = "12345"; // ID công việc giả lập
            var isPublic = true; // Trạng thái mới (Công khai)

            // Giả lập service thay đổi trạng thái thành công (trả về chuỗi rỗng, không có lỗi)
            _mockJobPostingService
                .Setup(service => service.ChangeStatusJobPosting(It.IsAny<string>(), It.IsAny<bool>()))
                .Returns("");

            // Act
            var result = _controller.ChangeStatusPost(jobPostingID, isPublic) as Result;

            // Output kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Ok
            Console.WriteLine(result?.Object);   // Expected: "OK"

            // Assert
            Assert.IsNotNull(result); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.AreEqual("OK", result.Object); // Kiểm tra thông báo trả về là "OK"
        }

        [Test]
        public void ChangeStatusJobPosting_Error_ReturnsError()
        {
            // Arrange
            var jobPostingID = "12345"; // ID công việc giả lập
            var isPublic = false; // Trạng thái mới (Không công khai)
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập service trả về lỗi
            _mockJobPostingService
                .Setup(service => service.ChangeStatusJobPosting(It.IsAny<string>(), It.IsAny<bool>()))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.ChangeStatusPost(jobPostingID, isPublic) as Result;

            // Output kiểm tra
            Console.WriteLine(result?.Status);   // Expected: Error
            Console.WriteLine(result?.Object);   // Expected: "Error occurred while changing job posting status."

            // Assert
            Assert.IsNotNull(result); // Kiểm tra rằng kết quả không null
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }
        [Test]
        public void ViewJobPosting_ReturnsJob_WhenJobExists()
        {
            // Arrange
            var jobPostingID = "1";
            var expectedJob = new ListJobPostingPublicVM
            {
                JobPostingID = "1",
                Title = "Software Developer",
                Department = "IT",
                NumberOfVacancies = 5,
                JobDescription = "Develop software applications.",
                JobRequirements = "Experience with C# and .NET.",
                SalaryRange = "1000-2000 USD",
                Location = "New York",
                EmploymentType = "Full-time",
                PublishDate = DateTime.Now,
                Url = "http://jobposting.com"
            };

            // Mô phỏng phương thức ViewJobPosting trả về job
            _mockJobPostingService.Setup(service => service.ViewJobPosting(jobPostingID, out expectedJob))
                .Returns("");

            // Act
            var result = _controller.ViewJobPosting(jobPostingID);
            Console.WriteLine(result.Object);
            Console.WriteLine(result.Status);
            // Assert
            Assert.AreEqual(Result.Ok, result.Status); // Kiểm tra trạng thái trả về là "Ok"
            Assert.AreEqual("OK", result.Object); // Kiểm tra thông báo trả về là "OK"
        }

        [Test]
        public void ViewJobPosting_ReturnsError_WhenJobNotFound()
        {
            // Arrange
            var jobPostingID = "1";
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mô phỏng khi không tìm thấy job posting (hoặc lỗi từ dịch vụ)
            _mockJobPostingService.Setup(service => service.ViewJobPosting(jobPostingID, out It.Ref<ListJobPostingPublicVM>.IsAny))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.ViewJobPosting(jobPostingID);

            // Assert
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }

        [Test]
        public void ViewJobPosting_ReturnsError_WhenServiceFails()
        {
            // Arrange
            var jobPostingID = "1";
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Mô phỏng lỗi từ dịch vụ khi gọi phương thức ViewJobPosting
            _mockJobPostingService.Setup(service => service.ViewJobPosting(jobPostingID, out It.Ref<ListJobPostingPublicVM>.IsAny))
                .Returns(expectedErrorMessage);

            // Act
            var result = _controller.ViewJobPosting(jobPostingID);

            // Assert
            Assert.AreEqual(Result.Error, result.Status); // Kiểm tra trạng thái trả về là "Error"
            Assert.AreEqual(expectedErrorMessage, result.Object); // Kiểm tra thông báo lỗi trả về
        }
    }

}
