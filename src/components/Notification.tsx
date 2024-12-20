'use client';

import { Dropdown, Badge, Card, Spin, Button } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import fetcher from '@/api/fetcher';

export interface Notification {
  notificationID: string;
  userID: string;
  title: any;
  content: string;
  redirectUrl: any;
  isRead: boolean;
  readDate: string;
  createdDate: string;
  type: number;
}

const NotificationDropdown = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  const fetchNotifications = async () => {
    try {
      const response = await fetcher(`/api/Common/GetNotification?PageSize=15`, { method: 'GET' }, false);
      const result = await response.json();
      if (response.ok) {
        setNotifications(result?.object.Notifications || []);
        setCount(result?.object.TotalUnRead || 0);
      } else {
        console.error('Failed to fetch notifications:', response);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateRead = async (notificationID: string) => {
    try {
      await fetcher(`/api/Common/UpdateReadNotify?NotificationID=${notificationID}`, { method: 'PUT' }, false);
      fetchNotifications();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateAllRead = async () => {
    try {
      await fetcher(`/api/Common/UpdateReadAllNotify`, { method: 'PUT' }, false);
      fetchNotifications();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // const connection = new signalR.HubConnectionBuilder()
		// 	.withUrl(${process.env.NEXT_PUBLIC_API_URL}/WebHub)
		// 	.configureLogging(signalR.LogLevel.Information)
		// 	.build();

		// connection
		// 	.start()
		// 	.then(() => fetchNotifications())
		// 	.catch((err) => console.error('SignalR connection error:', err));

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${process.env.NEXT_PUBLIC_API_URL}/WebHub`)
      .configureLogging(signalR.LogLevel.Information)
      .build();

    const startConnection = async () => {
      try {
        await connection.start();
        console.log('SignalR connected');
      } catch (err) {
        console.error('SignalR connection error:', err);
        setTimeout(startConnection, 5000); 
      }
    };
    connection.on('HaveNewNotification', () => {
      fetchNotifications();
    });
    startConnection();
    return () => {
      connection
        .stop()
        .then(() => console.log('SignalR disconnected'))
        .catch((err) => console.error('Error disconnecting SignalR:', err));
    };
  }, []);

  const filteredNotifications = (() => {
    if (activeTab === 'unread') {
      return notifications.filter((item: Notification) => !item.isRead);
    } else if (activeTab === 'isread') {
      return notifications.filter((item: Notification) => item.isRead);
    }
    return notifications; 
  })();

  const menu = (
    <div className='mr-4 mt-6 w-96 rounded-md bg-white shadow-lg'>
      <div className='px-4 py-2'>
        <h3 className='text-xl font-bold'>Thông báo</h3>
        <div className='my-4 flex gap-2'>
          <Button
            type={activeTab === 'all' ? 'primary' : 'default'}
            onClick={() => setActiveTab('all')}
          >
            Tất cả
          </Button>
          <Button
            type={activeTab === 'unread' ? 'primary' : 'default'}
            onClick={() => setActiveTab('unread')}
          >
            Chưa đọc
          </Button>
          <Button
            type={activeTab === 'isread' ? 'primary' : 'default'}
            onClick={() => setActiveTab('isread')}
          >
            Đã đọc
          </Button>
        </div>
      </div>
      <div className='max-h-96 overflow-y-auto'>
        {loading ? (
          <div className='my-4 flex justify-center'>
            <Spin />
          </div>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map((item: Notification) => (
            <Card
              key={item?.notificationID}
              bordered={false}
              className={`p-4 hover:bg-gray-100 ${!item.isRead ? 'border-r-4 border-blue-500' : ''}`}
              onClick={() => updateRead(item?.notificationID)}
            >
              <p className='text-base font-semibold text-gray-700'>{item?.content}</p>
              <span className='mt-4 text-xs text-gray-400'>{new Date(item?.createdDate).toLocaleString()}</span>
            </Card>
          ))
        ) : (
          <p className='py-4 text-center text-gray-500'>Không có thông báo</p>
        )}
      </div>
      <div className='border-t p-2 text-right'>
        <a
          onClick={updateAllRead}
          className='text-blue-500 cursor-pointer'
        >
          Đánh dấu là đã đọc hết
        </a>
      </div>
    </div>
  );

  return (
    <Dropdown
      className='p-20'
      menu={{ items: [] }}
      trigger={['click']}
      placement='bottom'
      dropdownRender={() => menu}
    >
      <Badge count={count}>
        <BellOutlined className='cursor-pointer text-xl' />
      </Badge>
    </Dropdown>
  );
};

export default NotificationDropdown;
