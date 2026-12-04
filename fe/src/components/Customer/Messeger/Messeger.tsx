import { Input, Avatar, Badge } from 'antd';
import { UserOutlined, SendOutlined } from '@ant-design/icons';

const ChatPage = () => {
  return (
    <div className="flex h-screen">
      <div className="w-1/4 p-4 bg-gray-100 border-r border-gray-300">
        <h2 className="text-lg font-semibold mb-4">Active Conversations</h2>
        <div className="space-y-4">
          {['Admin', 'Manager'].map((name, index) => (
            <div key={index} className="flex items-center space-x-3 cursor-pointer">
              <Badge dot status="success">
                <Avatar icon={<UserOutlined />} />
              </Badge>
              <div>
                <h4 className="font-medium">{name}</h4>
                <p className="text-sm text-gray-500">xin chào...</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex items-center p-4 border-b border-gray-300">
          <Avatar icon={<UserOutlined />} />
          <div className="ml-3">
            <h3 className="font-semibold">Admin</h3>
            <p className="text-sm text-gray-500">Reply to message</p>
          </div>
        </div>

        <div className="flex-1 p-4">
          <div className="space-y-4">
            <div className="flex">
              <div className="bg-gray-200 p-3 rounded-md max-w-xs">
                I want to make an appointment tomorrow from 2:00 to 5:00pm?
              </div>
              <span className="text-xs text-gray-500 ml-2 self-end">1:55pm</span>
            </div>
            <div className="flex justify-end">
              <div className="bg-blue-500 text-white p-3 rounded-md max-w-xs">
                Hello! I will check the schedule and inform you.
              </div>
              <span className="text-xs text-gray-500 ml-2 self-end">1:55pm</span>
            </div>
            <div className="flex">
              <div className="bg-gray-200 p-3 rounded-md max-w-xs">
                Ok, thanks for your reply.
              </div>
              <span className="text-xs text-gray-500 ml-2 self-end">1:55pm</span>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-gray-300 flex items-center">
          <Input className="flex-1" placeholder="Type something here" />
          <SendOutlined className="ml-4 text-blue-500 text-xl cursor-pointer" />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
