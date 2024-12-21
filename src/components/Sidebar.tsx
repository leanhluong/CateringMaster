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
	ProfileOutlined,
	HomeOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getCookie } from 'cookies-next';

const getRole = getCookie('roleType')?.toString();

const listMenu = [
	{
		title: 'Tổng quát',
		items: [
			{
				key: '1',
				icon: <DashboardOutlined />,
				url: '/management/dashboard',
				label: <Link href='/management/dashboard'>Thống kê</Link>,
				roles: ['1'], 
			},
			{
				key: '2',
				icon: <UserOutlined />,
				url: '/management/users',
				label: <Link href='/management/users'>Quản lí người dùng</Link>,
				roles: ['1'], 
			},
			{
				key: '3',
				icon: <TeamOutlined />,
				url: '/management/customers',
				label: <Link href='/management/customers'>Quản lí khách hàng</Link>,
				roles: ['1'], 
			},
			{
				key: '4',
				icon: <FileTextOutlined />,
				url: '/management/blogs',
				label: <Link href='/management/blogs'>Quản lí bài viết</Link>,
				roles: ['1'], 
			},
			{
				key: '1',
				icon: <HomeOutlined />,
				url: '/manage_customer/home',
				label: <Link href='/manage_customer/home'>Trang chủ</Link>,
				roles: ['2'], 
			},
			{
				key: '1',
				icon: <ShoppingCartOutlined />,
				url: "/management_headchef/ingredient",
				label: <Link href="/management_headchef/ingredient">Nguyên liệu</Link>,
				roles: ['3'], 
			},
			{
				key: '2',
				icon: <MenuOutlined />,
				url: "/management_headchef/menu",
				label: <Link href="/management_headchef/menu">Danh Sách Khách hàng</Link>,
				roles: ['3'], 
			},
			{
				key: '2',
				icon: <ShoppingCartOutlined />,
				url: "/management_headchef/menuConfiguration",
				label: <Link href="/management_headchef/menuConfiguration">Cấu hình menu</Link>,
				roles: ['3'], 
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
				roles: ['1'], 
			},
			{
				key: '6',
				icon: <ReadOutlined />,
				url: '/management/menu',
				label: <Link href='/management/menus'>Quản lý thực đơn</Link>,
				roles: ['1'],
			},
			{
				key: '7',
				icon: <ShoppingOutlined />,
				url: '/management/order',
				label: <Link href='/management/orders'>Quản lý đơn hàng</Link>,
				roles: ['1'],
			},
			{
				key: '8',
				icon: <ShoppingCartOutlined />,
				url: '/management/ingredients',
				label: <Link href='/management/ingredients'>Quản lý nguyên liệu</Link>,
				roles: ['1'],
			},
			{
				key: '9',
				icon: <InboxOutlined />,
				url: '/management/confirms',
				label: <Link href='/management/confirms'>Xác nhận nguyên liệu</Link>,
				roles: ['1'],
			},
			{
				key: '2',
				icon: <ShoppingCartOutlined />,
				url: '/manage_customer/order',
				label: <Link href='/manage_customer/order'>Đặt hàng Thêm</Link>,
				roles: ['2'],
			},
			{
				key: '3',
				icon: <ShoppingOutlined />,
				url: '/manage_customer/list-order',
				label: <Link href='/manage_customer/list-order'>Đơn hàng</Link>,
				roles: ['2'],
			},
			{
				key: '4',
				icon: <ProfileOutlined />,
				url: '/manage_customer/menu',
				label: <Link href='/manage_customer/menu'>Thực đơn hàng tuần</Link>,
				roles: ['2'],
			},
			{
				key: '7',
				icon: <ShoppingOutlined />,
				url: "/management_headchef/list-order",
				label: <Link href='/management_headchef/list-order'>Quản lý đơn hàng</Link>,
				roles: ['3'],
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
				roles: ['1'],
			},
			{
				key: '11',
				icon: <CommentOutlined />,
				url: '/management/feedbacks',
				label: <Link href='/management/feedbacks'>Quản lí phản hồi</Link>,
				roles: ['1'],
			},
			{
				key: '12',
				icon: <ContactsOutlined />,
				url: '/management/contacts',
				label: <Link href='/management/contacts'>Quản lí liên hệ</Link>,
				roles: ['1'],
			},
			{
				key: '6',
				icon: <MessageOutlined />,
				url: '/manage_customer/messenger',
				label: <Link href='/manage_customer/messenger'>Tin nhắn</Link>,
				roles: ['2'],
			},
			{
				key: '7',
				icon: <CommentOutlined />,
				url: '/manage_customer/feedback',
				label: <Link href='/manage_customer/feedback'>Phản hồi</Link>,
				roles: ['2'],
			},
		],
	},
	{
		title: 'Tài Khoản',
		items: [
			{
				key: '8',
				icon: <UserOutlined />,
				url: '/manage_customer/profile',
				label: <Link href='/manage_customer/profile'>Thông tin cá nhân</Link>,
				roles: ['1', '2','3','4','5','6'],
			},
			{
				key: '13',
				icon: <SettingOutlined />,
				url: '#',
				label: <Link href='#'>Cài đặt</Link>,
				roles: ['1', '2', '3'],
			},
			{
				key: '14',
				icon: <LogoutOutlined />,
				url: '#',
				label: <Link href='#'>Đăng xuất</Link>,
				roles: ['1', '2', '3'],
			},
		],
	},
];

const Sidebar = ({ collapsed }: any) => {
	const pathName = usePathname();

	const filteredMenu = listMenu.map((group) => ({
		...group,
		items: group.items.filter((item) => item.roles.includes(getRole || '')),
	})).filter((group) => group.items.length > 0);

	return (
		<aside className='fixed flex h-full w-64 flex-col text-white shadow-lg'>
			<div className='menu-container overflow-y-auto'>
				{filteredMenu.map((group, index) => (
					<div key={index} className='menu-group mb-4'>
						<div className='menu-title border-b border-gray-700 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-gray-400'>
							{group.title}
						</div>
						<Menu
							theme='light'
							mode='inline'
							defaultSelectedKeys={['1']}
							selectedKeys={group.items
								?.filter((item) => pathName.startsWith(item.url))
								.map((item) => item.key)}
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
