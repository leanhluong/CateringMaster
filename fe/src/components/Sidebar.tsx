import { Menu, message } from 'antd';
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
	SolutionOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { deleteCookie, getCookie } from 'cookies-next';
import { ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import { parseResponseBody } from '@/api/util';
import { useEffect, useState } from 'react';

const Sidebar = ({ collapsed }: { collapsed: boolean }) => {
	const pathName = usePathname();
	const router = useRouter();
	const [getRole, setGetRole] = useState(getCookie('roleType')?.toString());

	const listMenu = [
		{
			title: 'Tổng quát',
			items: [
				{ key: 'users', icon: <UserOutlined />, url: '/admin/users', label: 'Quản lí người dùng', roles: ['1'] },
				{
					key: 'customers',
					icon: <TeamOutlined />,
					url: '/admin/customers',
					label: 'Quản lí khách hàng',
					roles: ['1', '4'],
				},
				{
					key: 'suppliers',
					icon: <SolutionOutlined />,
					url: '/admin/suppliers',
					label: 'Quản lí nhà cung cấp',
					roles: ['1', '4'],
				},
				{ key: 'blogs', icon: <FileTextOutlined />, url: '/admin/blogs', label: 'Quản lí bài viết', roles: ['1', '4'] },
				{ key: 'home', icon: <HomeOutlined />, url: '/customer/home', label: 'Trang chủ', roles: ['2'] },
				{
					key: 'ingredients',
					icon: <ShoppingCartOutlined />,
					url: '/headchef/ingredient',
					label: 'Danh sách tổng hợp nguyên liệu',
					roles: ['3'],
				},
				{
					key: 'menu',
					icon: <MenuOutlined />,
					url: '/headchef/menu',
					label: 'Danh sách khách hàng',
					roles: ['3'],
				},
				{
					key: 'menuConfig',
					icon: <ShoppingCartOutlined />,
					url: '/headchef/menuConfiguration',
					label: 'Quản lý loại thực đơn',
					roles: ['3'],
				},
			],
		},
		{
			title: 'Thực đơn và đơn hàng',
			items: [
				{ key: 'foods', icon: <InboxOutlined />, url: '/admin/foods', label: 'Quản lí món ăn', roles: ['1'] },
				{ key: 'foods', icon: <InboxOutlined />, url: '/headchef/foods', label: 'Quản lí món ăn', roles: ['3'] },
				// { key: 'menus', icon: <ReadOutlined />, url: '/admin/menus', label: 'Quản lý thực đơn', roles: ['1'] },
				{ key: 'orders', icon: <ShoppingOutlined />, url: '/admin/orders', label: 'Quản lý đơn hàng', roles: ['1', '4'] },
				// {
				// 	key: 'ingredient',
				// 	icon: <InboxOutlined />,
				// 	url: '/admin/confirms',
				// 	label: 'Quản lý nguyên liệu',
				// 	roles: ['1', '3'],
				// },
				{
					key: 'listIngredients',
					icon: <ShoppingCartOutlined />,
					url: '/admin/ingredients',
					label: 'Quản lý danh sách nguyên liệu',
					roles: ['1', '4'],
				},
				{
					key: 'confirms',
					icon: <InboxOutlined />,
					url: '/admin/confirms',
					label: 'Xác nhận danh sách nguyên liệu',
					roles: ['1', '4'],
				},
				{
					key: 'report',
					icon: <FileTextOutlined />,
					url: '/admin/report',
					label: 'Báo cáo',
					roles: ['1', '4'],
				},
				{
					key: 'listOrder',
					icon: <ShoppingOutlined />,
					url: '/customer/list-order',
					label: 'Đơn hàng',
					roles: ['2'],
				},
				{
					key: 'weeklyMenu',
					icon: <ProfileOutlined />,
					url: '/customer/menu',
					label: 'Thực đơn hàng tuần',
					roles: ['2'],
				},
				{
					key: 'addMenu',
					icon: <ProfileOutlined />,
					url: '/customer/add-menu',
					label: 'Thêm đơn hàng cơm đặc biệt',
					roles: ['2'],
				},
				{
					key: 'chefOrder',
					icon: <ShoppingOutlined />,
					url: '/headchef/list-order',
					label: 'Quản lý đơn hàng',
					roles: ['3'],
				},
				{
					key: 'driveOrder',
					icon: <ShoppingOutlined />,
					url: '/drive/list-order',
					label: 'Quản lý đơn hàng',
					roles: ['5'],
				},
			],
		},
		{
			title: 'Hỗ trợ',
			items: [
				// { key: 'messages', icon: <MessageOutlined />, url: '/admin/messages', label: 'Tin nhắn', roles: ['1'] },
				{
					key: 'feedbacks',
					icon: <CommentOutlined />,
					url: '/admin/feedbacks',
					label: 'Quản lí phản hồi',
					roles: ['1', '4'],
				},
				{
					key: 'contacts',
					icon: <ContactsOutlined />,
					url: '/admin/contacts',
					label: 'Quản lí liên hệ',
					roles: ['1', '4'],
				},
				// {
				// 	key: 'customerMessages',
				// 	icon: <MessageOutlined />,
				// 	url: '/customer/messenger',
				// 	label: 'Tin nhắn',
				// 	roles: ['2'],
				// },
				{
					key: 'customerFeedback',
					icon: <CommentOutlined />,
					url: '/customer/feedback',
					label: 'Phản hồi',
					roles: ['2'],
				},
			],
		},
		{
			title: 'Tài Khoản',
			items: [
				{ key: 'profile1', icon: <UserOutlined />, url: '/admin/profile', label: 'Thông tin cá nhân', roles: ['1','4'],},
				{ key: 'profile2', icon: <UserOutlined />, url: '/customer/profile', label: 'Thông tin cá nhân', roles: ['2'],},
				{ key: 'profile3', icon: <UserOutlined />, url: '/headchef/profile', label: 'Thông tin cá nhân', roles: ['3'],},
				{ key: 'profile5', icon: <UserOutlined />, url: '/drive/profile', label: 'Thông tin cá nhân', roles: ['5'],},
				// { key: 'settings', icon: <SettingOutlined />, url: '/settings', label: 'Cài đặt', roles: ['1', '2', '3', '5'] },
				{
					key: 'logout', icon: <LogoutOutlined />, url: '/login', onClick:() => handleLogout(),
					label: 'Đăng xuất', roles: ['1', '2', '3', '4', '5']
				},
			],
		},
	];

	const handleLogout = async () => {
		try {
			console.log('dawng xuatsaaaa')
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

	useEffect(() => {
		setGetRole(getCookie('roleType')?.toString());
	}, []);

	const filteredMenu = listMenu
		.map((group) => ({
			...group,
			items: group.items.filter((item) => item.roles.includes(getRole || '')),
		}))
		.filter((group) => group.items.length > 0);

	return (
		<aside className='fixed flex h-full w-64 flex-col text-white shadow-lg'>
			<div className='menu-container overflow-y-auto'>
				{filteredMenu.map((group, index) => (
					<div
						key={index}
						className='menu-group'
					>
						<div className='menu-title border-b border-gray-700 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-gray-400'>
							{group.title}
						</div>
						<Menu
							theme='light'
							mode='inline'
							defaultSelectedKeys={['dashboard']}
							selectedKeys={group.items
								.filter((item) => pathName === item.url)
								.map((item) => item.key)}
							items={group.items.map((item) => ({
								key: item.key,
								icon: item.icon,
								label: <Link href={item.url}>{item.label}</Link>,
								onClick: item.key === '14' ? handleLogout : undefined,
							}))}
							inlineCollapsed={collapsed}
						/>
					</div>
				))}
			</div>
		</aside>
	);
};

export default Sidebar;
