// "use client";

// import { Dropdown, Menu, Badge, Card, Spin } from "antd";
// import { BellOutlined } from "@ant-design/icons";
// import { useState, useEffect } from "react";
// import * as signalR from "@microsoft/signalr";
// import fetcher from "@/api/fetcher";

// const NotificationDropdown = () => {
//   const [notifications, setNotifications] = useState([]);
//   const [count, setCount] = useState(0);
//   const [loading, setLoading] = useState(true);

//   const fetchNotifications = async () => {
//     try {
//       const response = await fetcher(`/api/Common/GetNotification?PageSize=5`,
// 				{ method: 'GET' },
// 				false,
// 			);
//       const data = await response.json();
//       if (data.isOk) {
//         setNotifications(data.object.Notifications);
//         setCount(data.object.TotalUnRead);
//       }
//     } catch (error) {
//       console.error("Error fetching notifications:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchNotifications();

//     const connection = new signalR.HubConnectionBuilder()
//       .withUrl("https://localhost:7157/WebHub") 
//       .configureLogging(signalR.LogLevel.Information)
//       .build();

//     connection
//       .start()
//       .then(() => console.log("SignalR connected"))
//       .catch((err) => console.error("SignalR connection error:", err));

//     connection.on("ReceiveNotification", (newNotification) => {
//       setNotifications((prev) => [newNotification, ...prev]);
//       setCount((prev) => prev + 1);
//     });

//     return () => {
//       connection.stop();
//     };
//   }, []);

//   const menu = (
//     <Menu className="w-72">
//       <Menu.Item key="header" disabled>
//         <span className="font-semibold text-gray-700">Notification</span>
//       </Menu.Item>
//       <div className="max-h-60 overflow-y-auto">
//         {loading ? (
//           <Spin className="flex justify-center my-4" />
//         ) : notifications.length > 0 ? (
//           notifications.map((item) => (
//             <Menu.Item key={item.notificationID}>
//               <Card bordered={false} className="bg-gray-50 hover:bg-gray-100">
//                 <p className="font-semibold text-gray-700">{item.content}</p>
//                 <span className="text-xs text-gray-400">
//                   {new Date(item.createdDate).toLocaleString()}
//                 </span>
//               </Card>
//             </Menu.Item>
//           ))
//         ) : (
//           <Menu.Item disabled>
//             <p className="text-gray-500 text-center">No notifications</p>
//           </Menu.Item>
//         )}
//       </div>
//     </Menu>
//   );

//   return (
//     <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
//       <Badge count={count}>
//         <BellOutlined className="text-xl cursor-pointer" />
//       </Badge>
//     </Dropdown>
//   );
// };

// export default NotificationDropdown;

