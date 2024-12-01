import { Menu } from 'antd';
import {
	DashboardOutlined,
	UserOutlined,
	MenuOutlined,
	TeamOutlined,
	FileTextOutlined,
	ReadOutlined,
	ShoppingOutlined,
	ShoppingCartOutlined,
	InboxOutlined,
	MessageOutlined,
	CommentOutlined,
	ContactsOutlined,
	SettingOutlined,
	LogoutOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const listMenu = [
	{
		title: 'Tổng quát',
		items: [
			{
				key: '1',
				icon: <DashboardOutlined />,
				url: '/management/dashboard',
				label: <Link href='/management/dashboard'>Thống kê</Link>,
			},
			{
				key: '2',
				icon: <UserOutlined />,
				url: '/management/users',
				label: <Link href='/management/users'>Quản lí người dùng</Link>,
			},
			{
				key: '3',
				icon: <TeamOutlined />,
				url: '/management/customers',
				label: <Link href='/management/customers'>Quản lí khách hàng</Link>,
			},
			{
				key: '4',
				icon: <FileTextOutlined />,
				url: '/management/blogs',
				label: <Link href='/management/blogs'>Quản lí bài viết</Link>,
			},
		],
	},
	{
		title: 'Thực đơn và đơn hàng',
		items: [
			{
				key: '5',
				icon: <InboxOutlined />,
				url: '/management/foods',
				label: <Link href='/management/foods'>Quản lí món ăn</Link>,
			},
			{
				key: '6',
				icon: <ReadOutlined />,
				url: '/management/menu',
				label: <Link href='/management/menus'>Quản lý thực đơn</Link>,
			},
			{
				key: '7',
				icon: <ShoppingOutlined />,
				url: '/management/order',
				label: <Link href='/management/orders'>Quản lý đơn hàng</Link>,
			},
			{
				key: '8',
				icon: <ShoppingCartOutlined />,
				url: '/management/ingredients',
				label: <Link href='/management/ingredients'>Quản lý nguyên liệu</Link>,
			},
			{
				key: '9',
				icon: <InboxOutlined />,
				url: '/management/confirms',
				label: <Link href='/management/confirms'>Xác nhận nguyên liệu</Link>,
			},

		],
	},
	{
		title: 'Hỗ trợ',
		items: [
			{
				key: '10',
				icon: <MessageOutlined />,
				url: '/management/messages',
				label: <Link href='/management/messages'>Tin nhắn</Link>,
			},
			{
				key: '11',
				icon: <CommentOutlined />,
				url: '/management/feedbacks',
				label: <Link href='/management/feedbacks'>Quản lí phản hồi</Link>,
			},
			{
				key: '12',
				icon: <ContactsOutlined />,
				url: '/management/contacts',
				label: <Link href='/management/contacts'>Quản lí liên hệ</Link>,
			},
		],
	},
	{
		title: 'Orthers',
		items: [
			{
				key: '13',
				icon: <SettingOutlined />,
				url: '#',
				label: <Link href='#'>Cài đặt</Link>,
			},
			{
				key: '14',
				icon: <LogoutOutlined />,
				url: '#',
				label: <Link href='#'>Đăng xuất</Link>,
			},
		],
	},
];

const Sidebar = ({ collapsed }: any) => {
	const pathName = usePathname();

	return (
		<aside className='fixed flex h-full w-64 flex-col text-white shadow-lg'>
			<div className='menu-container overflow-y-auto'>
				{listMenu.map((group, index) => (
					<div
						key={index}
						className='menu-group mb-4'
					>
						<div className='menu-title border-b border-gray-700 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-gray-400'>
							{group.title}
						</div>
						<Menu
							theme='light'
							mode='inline'
							defaultSelectedKeys={['1']}
							selectedKeys={group.items?.filter((item) => pathName.startsWith(item.url)).map((item) => item.key)}
							items={group.items}
							inlineCollapsed={collapsed}
						/>
					</div>
				))}
			</div>
		</aside>
	);
};

export default Sidebar;
