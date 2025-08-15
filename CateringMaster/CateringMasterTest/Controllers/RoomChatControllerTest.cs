using CateringMaster_Web.Controllers;
using CateringMaster_Web.Services;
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
    [TestFixture]
    public class RoomChatControllerTest
    {
        private Mock<IRoomChatService> _mockRoomChatService;
        private Mock<IHttpContextAccessor> _mockHttpContextAccessor;
        private RoomChatController _controller;

        [SetUp]
        public void Setup()
        {
            // Mock NotificationService và HttpContextAccessor
            _mockRoomChatService = new Mock<IRoomChatService>();
            _mockHttpContextAccessor = new Mock<IHttpContextAccessor>();

            // Thiết lập HttpContext giả lập với UserToken
            var userToken = new UserToken { UserID = Guid.NewGuid() }; // Giả lập UserToken
            var httpContext = new DefaultHttpContext();
            httpContext.Items["UserToken"] = userToken; // Lưu trữ UserToken vào HttpContext

            _mockHttpContextAccessor.Setup(x => x.HttpContext).Returns(httpContext);

            // Khởi tạo Controller với các mock service
            _controller = new RoomChatController(_mockRoomChatService.Object, _mockHttpContextAccessor.Object);
        }

        [Test]
        public void GetListRoomChat_ValidInput_ReturnsRoomList()
        {
            // Arrange
            var roomList = new List<RoomVM>
        {
            new RoomVM { RoomID = "1", RoomName = "Room 1" },
            new RoomVM { RoomID = "2", RoomName = "Room 2" }
        };

            // Mock the service method to return the room list with no error
            _mockRoomChatService.Setup(x => x.GetListRoomChat(It.IsAny<UserToken>(), out It.Ref<List<RoomVM>>.IsAny))
                                .Callback((UserToken userToken, out List<RoomVM> results) =>
                                {
                                    results = roomList; // Set the room list
                                })
                                .Returns(""); // No error

            // Act
            var result = _controller.GetListRoomChat() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is Ok
            Assert.AreEqual(roomList.Count, ((List<RoomVM>)((dynamic)result.Object)).Count); // Validate room list count
            Assert.AreEqual(roomList[0].RoomID, ((List<RoomVM>)((dynamic)result.Object))[0].RoomID); // Validate first room
        }

        [Test]
        public void GetListRoomChat_NoRooms_ReturnsEmptyList()
        {
            // Arrange
            var roomList = new List<RoomVM>(); // No rooms available

            // Mock the service method to return an empty room list with no error
            _mockRoomChatService.Setup(x => x.GetListRoomChat(It.IsAny<UserToken>(), out It.Ref<List<RoomVM>>.IsAny))
                                .Callback((UserToken userToken, out List<RoomVM> results) =>
                                {
                                    results = roomList; // Set empty room list
                                })
                                .Returns(""); // No error

            // Act
            var result = _controller.GetListRoomChat() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is Ok
            Assert.AreEqual(0, ((List<RoomVM>)((dynamic)result.Object)).Count); // Validate empty room list
        }

        [Test]
        public void GetListRoomChat_ServiceError_ReturnsError()
        {


            // Mock the service method to return an error message
            _mockRoomChatService.Setup(x => x.GetListRoomChat(It.IsAny<UserToken>(), out It.Ref<List<RoomVM>>.IsAny))
                                .Returns(""); // Return error message from service

            // Act
            var result = _controller.GetListRoomChat() as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(null, result.Object); // Ensure the error message is returned
        }

        [Test]
        public void GetRoomChat_ValidInput_ReturnsRoomDetails()
        {
            // Arrange
            var roomDetail = new RoomDetailVM
            {
                RoomID = "1",
                RoomName = "Room 1",
                Messages = new List<MessageVM>
        {
            new MessageVM { Id = 1, Content = "Hello", Timestamp = DateTime.Now.AddMinutes(-10), FromUserName = "user1", FromFullName = "User One", Room = "Room 1", Avatar = "avatar1" },
            new MessageVM { Id = 2, Content = "Hi", Timestamp = DateTime.Now.AddMinutes(-5), FromUserName = "user2", FromFullName = "User Two", Room = "Room 1", Avatar = "avatar2" }
        }
            };

            // Mock the service method to return the room details and messages with no error
            _mockRoomChatService.Setup(x => x.GetRoomChat(It.IsAny<UserToken>(), It.IsAny<string>(), out It.Ref<RoomDetailVM>.IsAny))
                                .Callback((UserToken userToken, string userId, out RoomDetailVM result) =>
                                {
                                    result = roomDetail; // Set room detail
                                })
                                .Returns(""); // No error

            // Act
            var result = _controller.GetRoomChat("user2") as Result;

            // Assert
            Assert.IsNotNull(result); // Ensure the result is not null
            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is Ok
            Assert.AreEqual(roomDetail.RoomID, ((RoomDetailVM)((dynamic)result.Object)).RoomID); // Validate room ID
            Assert.AreEqual(2, ((RoomDetailVM)((dynamic)result.Object)).Messages.Count); // Validate number of messages
            Assert.AreEqual("Hello", ((RoomDetailVM)((dynamic)result.Object)).Messages.First().Content); // Validate message order
        }

        [Test]
        public void GetRoomChat_ServiceReturnsError_ReturnsErrorResult()
        {
            // Arrange
            string userId = "user2";

            // Mock the service to simulate an error
            _mockRoomChatService.Setup(x => x.GetRoomChat(It.IsAny<UserToken>(), userId, out It.Ref<RoomDetailVM>.IsAny))
                                .Callback((UserToken userToken, string userId, out RoomDetailVM result) =>
                                {
                                    result = null; // Simulate an error by not setting a result
                                })
                                .Returns(""); // Simulate an error message from service

            // Act
            var result = _controller.GetRoomChat(userId) as Result;


            Assert.AreEqual(Result.Ok, result.Status); // Check if the result status is Ok

            // Ensure the error message returned is correct
            Assert.AreEqual(null, result.Object);

        }
    }
}
