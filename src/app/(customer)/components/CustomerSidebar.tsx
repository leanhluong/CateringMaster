import { Button, Menu, message } from 'antd';
import {
	MenuOutlined,
	ShoppingCartOutlined,
	ShoppingOutlined,
	HomeOutlined,
	ProfileOutlined,
	UserOutlined,
	SettingOutlined,
	LogoutOutlined,
	SolutionOutlined,
	MessageOutlined,
	CommentOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import fetcher from '@/api/fetcher';
import router from 'next/router';
import { ENDPOINTS } from '@/api/constants';
import { parseResponseBody } from '@/api/util';

const listMenu = [
	{
		title: 'Chung',
		items: [
			{
				key: '1',
				icon: <HomeOutlined />,
				url: '/manage_customer/home',
				label: <Link href='/manage_customer/home'>Trang chủ</Link>,
			},
		],
	},
	{
		title: 'Đặt hàng',
		items: [
			{
				key: '2',
				icon: <ShoppingCartOutlined />,
				url: '/manage_customer/order',
				label: <Link href='/manage_customer/order'>Đặt hàng Thêm</Link>,
			},
			{
				key: '3',
				icon: <ShoppingOutlined />,
				url: '/manage_customer/list-order',
				label: <Link href='/manage_customer/list-order'>Đơn hàng</Link>,
			},
			{
				key: '4',
				icon: <ProfileOutlined />,
				url: '/manage_customer/menu',
				label: <Link href='/manage_customer/menu'>Thực đơn hàng tuần</Link>,
			},
		],
	},
	{
		title: 'Hỗ trợ',
		items: [
			{
				key: '6',
				icon: <MessageOutlined />,
				url: '/manage_customer/messenger',
				label: <Link href='/manage_customer/messenger'>Tin nhắn</Link>,
			},
			{
				key: '7',
				icon: <CommentOutlined />,
				url: '/manage_customer/feedback',
				label: <Link href='/manage_customer/feedback'>Phản hồi</Link>,
			},
			
		],
	},
	{
		title: 'Tài khoản',
		items: [
			{
				key: '8',
				icon: <UserOutlined />,
				url: '/manage_customer/profile',
				label: <Link href='/manage_customer/profile'>Thông tin cá nhân</Link>,
			},
			{
				key: '9',
				icon: <SettingOutlined />,
				url: '#',
				label: <Link href='#'>Cài đặt</Link>,
			},
			{
				key: '10',
				icon: <LogoutOutlined />,
				url: '#',
				label: <Link href='#'>Đăng xuất</Link>,
			},
		],
	},
];

const Sidebar = ({ collapsed }: any) => {
	const pathName = usePathname();
	const handleLogout = async () => {
		try {
			const response = await fetcher(ENDPOINTS.LOGOUT, { method: 'GET' }).then((resp) => parseResponseBody<any>(resp));
			if (response?.isOk) {
				await fetch('/api/logout', {
					method: 'GET',
				});
				message.success('Đăng xuất thành công ... ');
				router.push('/login');
			} else {
				message.error(response?.data?.object);
			}
		} catch (error) {
			message.error('An error occurred while logging out');
		}
	};

	return (
		<aside className='fixed flex h-screen w-64 flex-col text-white shadow-lg'>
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
