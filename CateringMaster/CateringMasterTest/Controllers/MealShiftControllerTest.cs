using CateringMaster_Web.Constant;
using CateringMaster_Web.Controllers;
using CateringMaster_Web.Models;
using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CateringMasterTest.Controllers
{
    public class MealShiftControllerTest
    {
        private Mock<IMealShiftService> _mockMealShiftService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private MealShiftController _controller;

        [SetUp]
        public void Setup()
        {
            // Khởi tạo Mock cho các dịch vụ
            _mockMealShiftService = new Mock<IMealShiftService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập một HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Tạo một userToken giả lập
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken;  // Lưu trữ userToken trong Items
            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext); // Thiết lập mock trả về httpContext

            // Khởi tạo Controller
            _controller = new MealShiftController(_mockMealShiftService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void GetListMealCate_Success_ReturnsOk()
        {
            // Arrange
            var mealCates = new List<MealCateVM>
            {
                new MealCateVM
                {
                    MealCateID = 1,
                    MealCateName = "Breakfast",
                    TimeBegin = TimeSpan.FromHours(6),
                    TimeEnd = TimeSpan.FromHours(10),
                    SubMealCate = new List<MealCate>
                    {
                        new MealCate { MealCateID = 1, MealCateName = "Pancakes", Description = "Fluffy pancakes", TimeBegin = TimeSpan.FromHours(6), TimeEnd = TimeSpan.FromHours(8) },
                        new MealCate { MealCateID = 2, MealCateName = "Omelette", Description = "Delicious omelette", TimeBegin = TimeSpan.FromHours(7), TimeEnd = TimeSpan.FromHours(9) }
                    }
                },
                new MealCateVM
                {
                    MealCateID = 2,
                    MealCateName = "Lunch",
                    TimeBegin = TimeSpan.FromHours(12),
                    TimeEnd = TimeSpan.FromHours(14),
                    SubMealCate = new List<MealCate>
                    {
                        new MealCate { MealCateID = 3, MealCateName = "Salad", Description = "Healthy salad", TimeBegin = TimeSpan.FromHours(12), TimeEnd = TimeSpan.FromHours(13) }
                    }
                }
            };

            // Giả lập phương thức GetListMealCate trả về kết quả thành công
            _mockMealShiftService
                .Setup(service => service.GetListMealCate(out It.Ref<List<MealCateVM>>.IsAny))
                .Callback((out List<MealCateVM> results) =>
                {
                    results = mealCates;
                })
                .Returns("");

            // Act
            var apiResult = _controller.GetListMealCate() as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Trạng thái là "Ok"
            Assert.AreEqual(mealCates, apiResult.Object); // Dữ liệu trả về giống như mong đợi
        }

        [Test]
        public void GetListMealCate_Error_ReturnsError()
        {
            // Arrange
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập phương thức GetListMealCate trả về thông báo lỗi
            _mockMealShiftService
                .Setup(service => service.GetListMealCate(out It.Ref<List<MealCateVM>>.IsAny))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.GetListMealCate() as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }


        [Test]
        public void AddMealShift_Success_ReturnsOk()
        {
            // Arrange
            var input = new MealShiftAddVM
            {
                CustomerID = "customer123",
                StartDate = DateTime.Now,
                EndDate = DateTime.Now.AddMonths(7),
                MealShift = new List<MealShiftItemAddVM>
                {
                    new MealShiftItemAddVM
                    {
                        MealCateID = 1,
                        MenuGroupID = 1,
                        EstimatedQuantity = 10,
                        Price = 20.0
                    }
                }
            };

            // Giả lập phương thức AddMealShiftForCus trả về thành công
            _mockMealShiftService
                .Setup(service => service.AddMealShiftForCus(It.IsAny<UserToken>(), It.IsAny<MealShiftAddVM>()))
                .Returns("");

            // Act
            var apiResult = _controller.AddMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object); // Dữ liệu trả về là "OKE"
        }

        // 2. Test lỗi: Hợp đồng đang thực hiện
        [Test]
        public void AddMealShift_ContractInProgress_ReturnsError()
        {
            // Arrange
            var input = new MealShiftAddVM
            {
                CustomerID = "customer123",
                StartDate = DateTime.Now,
                EndDate = DateTime.Now.AddMonths(7),
                MealShift = new List<MealShiftItemAddVM>
                {
                    new MealShiftItemAddVM
                    {
                        MealCateID = 1,
                        MenuGroupID = 1,
                        EstimatedQuantity = 10,
                        Price = 20.0
                    }
                }
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập tình huống có hợp đồng đang thực hiện
            _mockMealShiftService
                .Setup(service => service.AddMealShiftForCus(It.IsAny<UserToken>(), It.IsAny<MealShiftAddVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.AddMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }

        // 3. Test lỗi: Thời hạn hợp đồng phải ít nhất 6 tháng
        [Test]
        public void AddMealShift_InvalidContractDuration_ReturnsError()
        {
            // Arrange
            var input = new MealShiftAddVM
            {
                CustomerID = "customer123",
                StartDate = DateTime.Now,
                EndDate = DateTime.Now.AddMonths(5), // Thời gian hợp đồng không đủ 6 tháng
                MealShift = new List<MealShiftItemAddVM>
                {
                    new MealShiftItemAddVM
                    {
                        MealCateID = 1,
                        MenuGroupID = 1,
                        EstimatedQuantity = 10,
                        Price = 20.0
                    }
                }
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập phương thức AddMealShiftForCus trả về lỗi thời gian hợp đồng không hợp lệ
            _mockMealShiftService
                .Setup(service => service.AddMealShiftForCus(It.IsAny<UserToken>(), It.IsAny<MealShiftAddVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.AddMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }

        // 4. Test lỗi: Mã hợp đồng đã tồn tại
        [Test]
        public void AddMealShift_ContractCodeAlreadyExists_ReturnsError()
        {
            // Arrange
            var input = new MealShiftAddVM
            {
                CustomerID = "customer123",
                StartDate = DateTime.Now,
                EndDate = DateTime.Now.AddMonths(7),
                ContractCode = "EXISTING_CONTRACT_CODE", // Mã hợp đồng đã tồn tại
                MealShift = new List<MealShiftItemAddVM>
                {
                    new MealShiftItemAddVM
                    {
                        MealCateID = 1,
                        MenuGroupID = 1,
                        EstimatedQuantity = 10,
                        Price = 20.0
                    }
                }
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập phương thức AddMealShiftForCus trả về lỗi mã hợp đồng đã tồn tại
            _mockMealShiftService
                .Setup(service => service.AddMealShiftForCus(It.IsAny<UserToken>(), It.IsAny<MealShiftAddVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.AddMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }

        // 1. Test trường hợp xác nhận thành công
        [Test]
        public void ConfirmMealShift_Success_ReturnsOk()
        {
            // Arrange
            var input = new MealShiftConfirmVM
            {
                ContractID = "contract123",
                IsConfirm = true,
                Reason = null
            };

            // Giả lập phương thức ConfirmMealShift trả về thành công
            _mockMealShiftService
                .Setup(service => service.ConfirmMealShift(It.IsAny<UserToken>(), It.IsAny<MealShiftConfirmVM>()))
                .Returns("");

            // Giả lập việc xác nhận hợp đồng thành công
            _mockMealShiftService
                .Setup(service => service.ConfirmMealShift(It.IsAny<UserToken>(), It.IsAny<MealShiftConfirmVM>()))
                .Returns("");

            // Act
            var apiResult = _controller.ConfirmMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object); // Dữ liệu trả về là "OKE"
        }

        // 2. Test trường hợp hợp đồng không tồn tại
        [Test]
        public void ConfirmMealShift_ContractNotFound_ReturnsError()
        {
            // Arrange
            var input = new MealShiftConfirmVM
            {
                ContractID = "contract123",
                IsConfirm = true,
                Reason = null
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập việc không tìm thấy hợp đồng
            _mockMealShiftService
                .Setup(service => service.ConfirmMealShift(It.IsAny<UserToken>(), It.IsAny<MealShiftConfirmVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.ConfirmMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }

        // 3. Test trường hợp hợp đồng đã được xác nhận
        [Test]
        public void ConfirmMealShift_ContractAlreadyConfirmed_ReturnsError()
        {
            // Arrange
            var input = new MealShiftConfirmVM
            {
                ContractID = "contract123",
                IsConfirm = true,
                Reason = null
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập việc hợp đồng đã được xác nhận
            _mockMealShiftService
                .Setup(service => service.ConfirmMealShift(It.IsAny<UserToken>(), It.IsAny<MealShiftConfirmVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.ConfirmMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }

        // 4. Test trường hợp hợp đồng không đúng ContractID
        [Test]
        public void ConfirmMealShift_InvalidContractID_ReturnsError()
        {
            // Arrange
            var input = new MealShiftConfirmVM
            {
                ContractID = "contract123",
                IsConfirm = true,
                Reason = null
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập việc không khớp hợp đồng
            _mockMealShiftService
                .Setup(service => service.ConfirmMealShift(It.IsAny<UserToken>(), It.IsAny<MealShiftConfirmVM>()))
                .Returns(expectedErrorMessage);

            // Act
            var apiResult = _controller.ConfirmMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status); // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object); // Thông báo lỗi
        }

        [Test]
        public void GetDetailMealShift_Success_ReturnsOk()
        {
            // Arrange
            var inputCustomerID = "customer123";  // ID khách hàng
            var expectedMealShift = new MealShiftVM
            {
                ContractID = "contract123",
                CustomerID = "customer123",
                StartDate = DateTime.Now.AddDays(-10),
                EndDate = DateTime.Now.AddDays(10),
                Notes = "Some notes",
                ContractCode = "C001",
                MealShift = new List<MealShiftItemVM>
        {
            new MealShiftItemVM
            {
                MealShiftID = "mealShift123",
                MealCateID = 1,
                MenuGroupID = 1,
                MealCateName = "Breakfast",
                EstimatedQuantity = 100,
                Price = 1500.0
            }
        }
            };

            // Giả lập thành công khi gọi GetDetailMealShift
            _mockMealShiftService
             .Setup(service => service.GetDetailMealShift(It.IsAny<UserToken>(), It.IsAny<string>(), out It.Ref<MealShiftVM>.IsAny))
             .Returns((UserToken userToken, string customerID, out MealShiftVM results) =>
             {
                 results = expectedMealShift;  // Thiết lập kết quả trả về cho out parameter
                 return "";  // Trả về thông báo thành công (không có lỗi)
             });

            // Act
            var apiResult = _controller.GetDetailMealShift(inputCustomerID) as Result;

            // Assert
            Assert.IsNotNull(apiResult); // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status); // Trạng thái là "Ok"
            Assert.AreEqual(expectedMealShift, apiResult.Object); // Dữ liệu trả về khớp với expectedMealShift
        }


        [Test]
        public void GetDetailMealShift_InvalidCustomerID_ReturnsError()
        {
            // Arrange
            var inputCustomerID = "invalidCustomerID";  // ID khách hàng không tồn tại
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập không tìm thấy hợp đồng cho customerID
            _mockMealShiftService
                .Setup(service => service.GetDetailMealShift(It.IsAny<UserToken>(), inputCustomerID, out It.Ref<MealShiftVM>.IsAny))
                .Returns((UserToken userToken, string customerID, out MealShiftVM results) =>
                {
                    results = null;  // Không có kết quả trả về cho out parameter
                    return "Không có hợp đồng và ca ăn phù hợp";  // Thông báo lỗi
                });

            // Act
            var apiResult = _controller.GetDetailMealShift(inputCustomerID) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetDetailMealShift_CustomerIDNullOrEmpty_ReturnsError()
        {
            // Arrange
            var inputCustomerID = "";  // CustomerID là chuỗi rỗng
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập không có kết quả trả về khi CustomerID là rỗng
            _mockMealShiftService
                .Setup(service => service.GetDetailMealShift(It.IsAny<UserToken>(), inputCustomerID, out It.Ref<MealShiftVM>.IsAny))
                .Returns((UserToken userToken, string customerID, out MealShiftVM results) =>
                {
                    results = null;
                    return "CustomerID không hợp lệ";  // Thông báo lỗi cho trường hợp CustomerID không hợp lệ
                });

            // Act
            var apiResult = _controller.GetDetailMealShift(inputCustomerID) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void RenewedContract_Success_ReturnsOk()
        {
            // Arrange
            var input = new RenewedContractVM
            {
                ContractID = "contract123",
                EndDate = DateTime.Now.AddMonths(6) // Ngày gia hạn hợp đồng phải lớn hơn ngày kết thúc hiện tại
            };

            var contract = new Contract
            {
                ContractID = "contract123",
                EndDate = DateTime.Now.AddMonths(1), // Ngày kết thúc hợp đồng cũ
                Status = ContractStatus.Pending
            };

            // Giả lập việc gọi RenewedContract
            _mockMealShiftService
                .Setup(service => service.RenewedContract(It.IsAny<UserToken>(), input))
                .Returns("");  // Trả về thông báo thành công

            // Act
            var apiResult = _controller.RenewedContract(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object);  // Kiểm tra kết quả trả về
        }

        [Test]
        public void RenewedContract_InvalidEndDate_ReturnsError()
        {
            // Arrange
            var input = new RenewedContractVM
            {
                ContractID = "contract123",
                EndDate = DateTime.Now.AddMonths(1)  // Ngày gia hạn phải lớn hơn ngày kết thúc hợp đồng hiện tại
            };

            var contract = new Contract
            {
                ContractID = "contract123",
                EndDate = DateTime.Now.AddMonths(2),  // Ngày kết thúc hợp đồng cũ
                Status = ContractStatus.Pending
            };

            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập ngày gia hạn không hợp lệ
            _mockMealShiftService
                .Setup(service => service.RenewedContract(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Thông báo lỗi khi ngày gia hạn không hợp lệ

            // Act
            var apiResult = _controller.RenewedContract(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateMealShift_Success_ReturnsOk()
        {
            // Arrange
            var input = new MealShiftUpdateVM
            {
                ContractID = "contract123",
                StartDate = DateTime.Now.AddDays(1),
                EndDate = DateTime.Now.AddMonths(1),
                ContractCode = "C001",
                Notes = "Updated notes",
                MealShift = new List<MealShiftItemUpdateVM>
            {
                new MealShiftItemUpdateVM
                {
                    MealCateID = 1,
                    MenuGroupID = 1,
                    Notes = "Breakfast updated",
                    EstimatedQuantity = 120,
                    Price = 1500.0
                }
            }
            };

            var contract = new Contract
            {
                ContractID = "contract123",
                IsConfirm = false,  // Contract chưa được xác nhận
                Status = ContractStatus.Pending
            };

            var mealShifts = new List<MealShiftItemVM>
        {
            new MealShiftItemVM
            {
                MealShiftID = "mealShift123",
                MealCateID = 1,
                MenuGroupID = 1,
                MealCateName = "Breakfast",
                EstimatedQuantity = 100,
                Price = 1500.0
            }
        };
            // Giả lập cập nhật meal shift thành công
            _mockMealShiftService
                .Setup(service => service.UpdateMealShift(It.IsAny<UserToken>(), input))
                .Returns("");  // Trả về thông báo thành công

            // Act
            var apiResult = _controller.UpdateMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object);  // Kiểm tra kết quả trả về
        }


        [Test]
        public void UpdateMealShift_DbError_ReturnsError()
        {
            // Arrange
            var input = new MealShiftUpdateVM
            {
                ContractID = "contract123",
                StartDate = DateTime.Now.AddDays(1),
                EndDate = DateTime.Now.AddMonths(1),
                ContractCode = "C001",
                Notes = "Updated notes",
                MealShift = new List<MealShiftItemUpdateVM>
                {
                    new MealShiftItemUpdateVM
                    {
                        MealCateID = 1,
                        MenuGroupID = 1,
                        Notes = "Breakfast updated",
                        EstimatedQuantity = 120,
                        Price = 1500.0
                    }
                }
            };

            var contract = new Contract
            {
                ContractID = "contract123",
                IsConfirm = false,  // Contract chưa được xác nhận
                Status = ContractStatus.Pending
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            _mockMealShiftService
                .Setup(service => service.UpdateMealShift(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Lỗi trong quá trình xử lý

            // Act
            var apiResult = _controller.UpdateMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void ConfirmRenewedContract_Success_ReturnsOk()
        {
            // Arrange
            var input = new MealShiftConfirmVM
            {
                ContractID = "contract123",
                IsConfirm = true,  // Xác nhận gia hạn
                Reason = null       // Không có lý do (do đã xác nhận)
            };

            var contract = new Contract
            {
                ContractID = "contract123",
                Status = ContractStatus.RENEWED,  // Hợp đồng đang trong trạng thái RENEWED
                OldStatus = ContractStatus.Pending,
                RenewDate = DateTime.Now.AddMonths(6),  // Ngày gia hạn hợp đồng
                EndDate = DateTime.Now.AddMonths(1)    // Ngày kết thúc hợp đồng hiện tại
            };


            // Giả lập việc xác nhận gia hạn hợp đồng thành công
            _mockMealShiftService
                .Setup(service => service.ConfirmRenewedContract(It.IsAny<UserToken>(), input))
                .Returns("");  // Trả về thông báo thành công

            // Act
            var apiResult = _controller.ConfirmRenewedContract(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object);  // Kiểm tra kết quả trả về
        }

        [Test]
        public void ConfirmRenewedContract_DbError_ReturnsError()
        {
            // Arrange
            var input = new MealShiftConfirmVM
            {
                ContractID = "contract123",
                IsConfirm = true,  // Xác nhận gia hạn
                Reason = null       // Không có lý do (do đã xác nhận)
            };

            var contract = new Contract
            {
                ContractID = "contract123",
                Status = ContractStatus.RENEWED,  // Hợp đồng đang trong trạng thái RENEWED
                OldStatus = ContractStatus.Pending,
                RenewDate = DateTime.Now.AddMonths(6),  // Ngày gia hạn hợp đồng
                EndDate = DateTime.Now.AddMonths(1)    // Ngày kết thúc hợp đồng hiện tại
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            _mockMealShiftService
                .Setup(service => service.ConfirmRenewedContract(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Lỗi trong quá trình xử lý

            // Act
            var apiResult = _controller.ConfirmRenewedContract(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddMenuCateForMealShift_Success_ReturnsOk()
        {
            // Arrange
            var input = new MenuCateForMealShiftAddVM
            {
                MealShiftID = "mealShift123",
                ListMenuCateID = new List<int> { 1, 2, 3 }  // Danh sách MenuCateID hợp lệ
            };

            // Giả lập thành công khi gọi Add_UpdateMenuCateForMealShift
            _mockMealShiftService
                .Setup(service => service.Add_UpdateMenuCateForMealShift(It.IsAny<UserToken>(), input))
                .Returns("");  // Không có lỗi, trả về kết quả thành công

            // Act
            var apiResult = _controller.AddMenuCateForMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object);  // Kiểm tra kết quả trả về
        }

        [Test]
        public void AddMenuCateForMealShift_DbError_ReturnsError()
        {
            // Arrange
            var input = new MenuCateForMealShiftAddVM
            {
                MealShiftID = "mealShift123",
                ListMenuCateID = new List<int> { 1, 2, 3 }  // Danh sách MenuCateID hợp lệ
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập lỗi trong quá trình xử lý cơ sở dữ liệu
            _mockMealShiftService
                .Setup(service => service.Add_UpdateMenuCateForMealShift(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Lỗi trong quá trình thực thi

            // Act
            var apiResult = _controller.AddMenuCateForMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void AddMenuCateForMealShift_EmptyMenuCateList_ReturnsError()
        {
            // Arrange
            var input = new MenuCateForMealShiftAddVM
            {
                MealShiftID = "mealShift123",
                ListMenuCateID = new List<int>()  // Danh sách MenuCateID rỗng
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập không có lỗi trong quá trình xử lý
            _mockMealShiftService
                .Setup(service => service.Add_UpdateMenuCateForMealShift(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Không có lỗi

            // Act
            var apiResult = _controller.AddMenuCateForMealShift(input) as Result;
            Console.WriteLine(apiResult.Object);
            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateMenuCateForMealShift_Success_ReturnsOk()
        {
            // Arrange
            var input = new MenuCateForMealShiftAddVM
            {
                MealShiftID = "mealShift123",
                ListMenuCateID = new List<int> { 1, 2, 3 }  // Danh sách MenuCateID hợp lệ
            };

            // Giả lập thành công khi gọi Add_UpdateMenuCateForMealShift
            _mockMealShiftService
                .Setup(service => service.Add_UpdateMenuCateForMealShift(It.IsAny<UserToken>(), input))
                .Returns("");  // Không có lỗi, trả về kết quả thành công

            // Act
            var apiResult = _controller.UpdateMenuCateForMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual("OKE", apiResult.Object);  // Kiểm tra kết quả trả về
        }

        [Test]
        public void UpdateMenuCateForMealShift_DbError_ReturnsError()
        {
            // Arrange
            var input = new MenuCateForMealShiftAddVM
            {
                MealShiftID = "mealShift123",
                ListMenuCateID = new List<int> { 1, 2, 3 }  // Danh sách MenuCateID hợp lệ
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập lỗi trong quá trình xử lý cơ sở dữ liệu
            _mockMealShiftService
                .Setup(service => service.Add_UpdateMenuCateForMealShift(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Lỗi trong quá trình thực thi

            // Act
            var apiResult = _controller.UpdateMenuCateForMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void UpdateMenuCateForMealShift_EmptyMenuCateList_ReturnsError()
        {
            // Arrange
            var input = new MenuCateForMealShiftAddVM
            {
                MealShiftID = "mealShift123",
                ListMenuCateID = new List<int>()  // Danh sách MenuCateID rỗng
            };
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập không có lỗi trong quá trình xử lý
            _mockMealShiftService
                .Setup(service => service.Add_UpdateMenuCateForMealShift(It.IsAny<UserToken>(), input))
                .Returns(expectedErrorMessage);  // Không có lỗi

            // Act
            var apiResult = _controller.UpdateMenuCateForMealShift(input) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetMealShiftForHeadChef_Success_ReturnsOk()
        {
            // Arrange
            var customerId = "customer123";
            var expectedMealShift = new MealShiftForHcVM
            {
                ContractID = "contract123",
                CustomerID = customerId,
                StartDate = DateTime.Now.AddDays(1),
                EndDate = DateTime.Now.AddMonths(1),
                Notes = "Contract Notes",
                ContractCode = "C001",
                MealShift = new List<MealShiftHCItemVM>
                {
                    new MealShiftHCItemVM
                    {
                        MealCateID = 1,
                        MenuGroupID = 1,
                        Notes = "Breakfast",
                        EstimatedQuantity = 100,
                        Price = 1500.0,
                        MenuCateList = new List<string> { "Menu1", "Menu2" }
                    }
                }
            };

            // Giả lập truy vấn dữ liệu thành công từ cơ sở dữ liệu
            _mockMealShiftService
                .Setup(service => service.GetMealShiftForHeadChef(It.IsAny<UserToken>(), customerId, out It.Ref<MealShiftForHcVM>.IsAny))
                .Returns("")
                .Callback((UserToken userToken, string customerID, out MealShiftForHcVM result) =>
                {
                    result = expectedMealShift;  // Gán dữ liệu trả về từ cơ sở dữ liệu
                });

            // Act
            var apiResult = _controller.GetMealShiftForHeadChef(customerId) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual(expectedMealShift, apiResult.Object);  // Kiểm tra dữ liệu trả về
        }

        [Test]
        public void GetMealShiftForHeadChef_ContractNotFound_ReturnsError()
        {
            // Arrange
            var customerId = "customer123";
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập không tìm thấy hợp đồng
            _mockMealShiftService
                .Setup(service => service.GetMealShiftForHeadChef(It.IsAny<UserToken>(), customerId, out It.Ref<MealShiftForHcVM>.IsAny))
                .Returns(expectedErrorMessage)
                .Callback((UserToken userToken, string customerID, out MealShiftForHcVM result) =>
                {
                    result = null;  // Không có hợp đồng
                });

            // Act
            var apiResult = _controller.GetMealShiftForHeadChef(customerId) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }


        [Test]
        public void GetMealShiftForHeadChef_DbError_ReturnsError()
        {
            // Arrange
            var customerId = "customer123";
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập lỗi trong quá trình truy vấn cơ sở dữ liệu
            _mockMealShiftService
                .Setup(service => service.GetMealShiftForHeadChef(It.IsAny<UserToken>(), customerId, out It.Ref<MealShiftForHcVM>.IsAny))
                .Returns(expectedErrorMessage)
                .Callback((UserToken userToken, string customerID, out MealShiftForHcVM result) =>
                {
                    result = null;  // Không trả về dữ liệu
                });

            // Act
            var apiResult = _controller.GetMealShiftForHeadChef(customerId) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetMenuCateByMealShift_Success_ReturnsOk()
        {
            // Arrange
            var mealShiftId = "mealShift123";
            var expectedMenuForMealShift = new MenuForMealShiftVM
            {
                MealShiftID = mealShiftId,
                MealCateName = "Lunch",
                ListMenuCate = new List<MS_MenuCateItemVM>
                {
                    new MS_MenuCateItemVM { MenuCateID = 1, SubMenuCateID = 101 },
                    new MS_MenuCateItemVM { MenuCateID = 2, SubMenuCateID = 102 }
                }
            };

            // Giả lập truy vấn cơ sở dữ liệu thành công và trả về MenuCate
            _mockMealShiftService
                .Setup(service => service.GetMenuCateByMealShift(It.IsAny<UserToken>(), mealShiftId, out It.Ref<MenuForMealShiftVM>.IsAny))
                .Returns("")
                .Callback((UserToken userToken, string mealShiftID, out MenuForMealShiftVM result) =>
                {
                    result = expectedMenuForMealShift;  // Trả về dữ liệu hợp lệ
                });

            // Act
            var apiResult = _controller.GetMenuCateByMealShift(mealShiftId) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Ok, apiResult.Status);  // Trạng thái là "Ok"
            Assert.AreEqual(expectedMenuForMealShift, apiResult.Object);  // Kiểm tra dữ liệu trả về
        }

        [Test]
        public void GetMenuCateByMealShift_NotFound_ReturnsError()
        {
            // Arrange
            var mealShiftId = "mealShift123";
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.

            // Giả lập không tìm thấy MealShiftID
            _mockMealShiftService
                .Setup(service => service.GetMenuCateByMealShift(It.IsAny<UserToken>(), mealShiftId, out It.Ref<MenuForMealShiftVM>.IsAny))
                .Returns(expectedErrorMessage)
                .Callback((UserToken userToken, string mealShiftID, out MenuForMealShiftVM result) =>
                {
                    result = null;  // Không có dữ liệu
                });

            // Act
            var apiResult = _controller.GetMenuCateByMealShift(mealShiftId) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }

        [Test]
        public void GetMenuCateByMealShift_DbError_ReturnsError()
        {
            // Arrange
            var mealShiftId = "mealShift123";
            var expectedErrorMessage = "An error occurred. Please try again later (error has been reported to admin) [#0]"; // Modify this based on actual error returned.


            // Giả lập lỗi trong quá trình truy vấn cơ sở dữ liệu
            _mockMealShiftService
                .Setup(service => service.GetMenuCateByMealShift(It.IsAny<UserToken>(), mealShiftId, out It.Ref<MenuForMealShiftVM>.IsAny))
                .Returns(expectedErrorMessage)
                .Callback((UserToken userToken, string mealShiftID, out MenuForMealShiftVM result) =>
                {
                    result = null;  // Không có dữ liệu
                });

            // Act
            var apiResult = _controller.GetMenuCateByMealShift(mealShiftId) as Result;

            // Assert
            Assert.IsNotNull(apiResult);  // Kết quả không null
            Assert.AreEqual(Result.Error, apiResult.Status);  // Trạng thái là "Error"
            Assert.AreEqual(expectedErrorMessage, apiResult.Object);  // Kiểm tra thông báo lỗi
        }
    }

}
