'use client';
import Image from 'next/image';
import { Avatar, Dropdown, Form, message, MenuProps, Badge } from 'antd';
import {
	BellOutlined,
	CheckCircleOutlined,
	LockOutlined,
	LogoutOutlined,
	MenuFoldOutlined,
	MenuUnfoldOutlined,
	SettingOutlined,
	UserOutlined,
} from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import axiosInstance from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/constants';
import { useRouter } from 'next/navigation';
import fetcher from '@/api/fetcher';
import { getCookie } from 'cookies-next';
import ChangePasswordModal from './Authentication/ChangePassword/ChangePasswordModel';
import EditProfileModal from './User/EditProfile/EditProfileModel';
import ConfirmMeal from './Customer/ConfirmMeal/ConfirmMeal';
import { parseResponseBody } from '@/api/util';

const getRole = getCookie('roleType')?.toString();
const Header = ({ toggleCollapsed, collapsed }: any) => {
	const [isProfileModalVisible, setProfileModalVisible] = useState(false);
	const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);
	const [isConfirmMealVisible, setConfirmMealVisible] = useState(false);
	const [avatar, setAvatar] = useState('/images/user.jpg');
	const [data, setData] = useState<any>();
	const [form] = Form.useForm();
	const router = useRouter();

	const handleMenuClick = ({ key }: any) => {
		if (key === '2') {
			setProfileModalVisible(true);
		} else if (key === '3') {
			setPasswordModalVisible(true);
		} else if (key === '4' && getRole === '2') {
			setConfirmMealVisible(true);
		} else if (key === '5') {
			handleLogout();
		}
	};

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

	const items: MenuProps['items'] = [
		{ key: '1', label: 'My Account', icon: <SettingOutlined />, disabled: true },
		{ type: 'divider' },
		{ key: '2', label: 'Thông tin cá nhân', icon: <UserOutlined /> },
		{ key: '3', label: 'Đổi mật khẩu', icon: <LockOutlined /> },
		...(getRole === '2' ? [{ key: '4', label: 'Xác nhận ca ăn', icon: <CheckCircleOutlined /> }] : []),
		{ type: 'divider' },
		{ key: '5', label: 'Đăng xuất', icon: <LogoutOutlined /> },
	];

	const viewProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile', {});
			form.setFieldsValue(response.data.object);
			setAvatar(response.data.object.avatar || '/images/user.jpg');
			setData(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	useEffect(() => {
		viewProfile();
	}, []);

	return (
		<header className='sticky top-0 z-50 flex items-center justify-between bg-white px-8 shadow-md'>
			<div className='flex items-center gap-6'>
				<div className='flex items-center gap-4'>
					<span className='h-20 w-20 rounded-full'>
						<Image
							src='/images/logo.png'
							alt='Logo'
							width={80}
							height={80}
							className='mr-2'
						/>
					</span>
					{!collapsed && <h1 className='text-2xl font-semibold text-gray-800'>An Anh Catering</h1>}
				</div>
				<div
					onClick={toggleCollapsed}
					className='cursor-pointer'
				>
					{collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
				</div>
			</div>

			<div className='flex items-center space-x-6'>
				<div className='relative flex h-10 w-10 items-center justify-center rounded-full bg-gray-200'>
					<Badge
						count={2}
						offset={[-5, 5]}
					>
						<BellOutlined className='cursor-pointer text-2xl' />
					</Badge>
				</div>

				<Dropdown
					menu={{ items: items, onClick: handleMenuClick }}
					trigger={['click']}
				>
					<div className='flex items-center gap-4'>
						<div>
							<Avatar
								size={50}
								src={data?.avatar || avatar}
								className='cursor-pointer'
							/>
						</div>
						<div className='hidden text-right lg:block'>
							<p className='block text-xl font-medium'>{data?.fullName}</p>
							{/* {getRole === '1' && (
								<p className='block text-sm font-medium text-gray-600 dark:text-white'>Quản trị viên</p>
							)}
							{getRole === '2' && <p className='block text-sm font-medium text-gray-600 dark:text-white'>Người dùng</p>}
							{getRole === '3' && <p className='block text-sm font-medium text-gray-600 dark:text-white'>Đầu bếp</p>}
							{getRole === '4' && <p className='block text-sm font-medium text-gray-600 dark:text-white'>Lái xe</p>} */}
						</div>
					</div>
				</Dropdown>
			</div>
			<EditProfileModal
				isVisible={isProfileModalVisible}
				onClose={() => setProfileModalVisible(false)}
				setData={setData}
				SAvatar={setAvatar}
			/>
			<ChangePasswordModal
				isVisible={isPasswordModalVisible}
				onClose={() => setPasswordModalVisible(false)}
			/>
			{isConfirmMealVisible && (
				<ConfirmMeal
					handleModalCancel={() => {
						setConfirmMealVisible(false);
					}}
					// id={idFood}
					// idCustomerEdit={idCustomerEdit}
					open={isConfirmMealVisible}
				/>
			)}
		</header>
	);
};

export default Header;
