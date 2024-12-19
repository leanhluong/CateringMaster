// components/NotificationDropdown.jsx
"use client";

import { Dropdown, Menu, Badge, Card } from "antd";
import { BellOutlined } from "@ant-design/icons";
import { useState } from "react";

const notifications = [
  {
    id: 1,
    title: "Edit your information in a swipe",
    description: "Sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim.",
    date: "12 May, 2025",
  },
  {
    id: 2,
    title: "It is a long established fact",
    description: "That a reader will be distracted by the readable.",
    date: "24 Feb, 2025",
  },
  {
    id: 3,
    title: "There are many variations",
    description: "Of passages of Lorem Ipsum available, but the majority have suffered.",
    date: "04 Jan, 2025",
  },
];

const NotificationDropdown = () => {
  const [count, setCount] = useState(notifications.length);

  const menu = (
    <Menu className="w-72">
      <Menu.Item key="header" disabled>
        <span className="font-semibold text-gray-700">Notification</span>
      </Menu.Item>
      <div className="max-h-60 overflow-y-auto">
        {notifications.map((item) => (
          <Menu.Item key={item.id}>
            <Card bordered={false} className="bg-gray-50 hover:bg-gray-100">
              <h4 className="font-semibold text-gray-700">{item.title}</h4>
              <p className="text-gray-500 text-sm">{item.description}</p>
              <span className="text-xs text-gray-400">{item.date}</span>
            </Card>
          </Menu.Item>
        ))}
      </div>
    </Menu>
  );

  return (
    <Dropdown overlay={menu} trigger={["click"]} placement="bottomRight">
      <Badge count={count}>
        <BellOutlined className="text-xl cursor-pointer" />
      </Badge>
    </Dropdown>
  );
};

export default NotificationDropdown;
