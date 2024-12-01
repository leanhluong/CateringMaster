'use client';
import Image from 'next/image';
import { Avatar, Button, Dropdown, Menu, Modal, Input, Form, Upload, message, MenuProps } from 'antd';
import { BellOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UploadOutlined } from '@ant-design/icons';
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

const Header = ({ toggleCollapsed, collapsed }: any) => {
	const [isProfileModalVisible, setProfileModalVisible] = useState(false);
	const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);
	const [isConfirmMealVisible, setConfirmMealVisible] = useState(false);
	const [idCustomerEdit, setIdCustomerEdit] = useState();
	const [avatar, setAvatar] = useState('/images/user.jpg');
	const [data, setData] = useState<any>();
	const [form] = Form.useForm();
	const router = useRouter();

	const handleMenuClick = ({ key }: any) => {
		if (key === '2') {
			//setIsModalVisible(true);
			setProfileModalVisible(true);
		} else if (key === '3') {
			setPasswordModalVisible(true);
		} else if (key === '4') {
			setConfirmMealVisible(true);
		} else if (key === '5') {
			handleLogout();
		}
	};

	const handleLogout = async () => {
		try {
			const response = await fetcher(ENDPOINTS.LOGOUT, { method: 'GET' }).then((resp) => parseResponseBody<any>(resp));

			// if(response?.data?.isOk){
			await fetch('/api/logout', {
				method: 'GET',
				credentials: 'include',
			});
			message.success('Đăng xuất thành công ... ');
			router.push('/login');
			// } else {
			// 	message.error(response?.data?.object);
			//}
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
		{ key: '1', label: 'My Account', disabled: true },
		{ type: 'divider' },
		{ key: '2', label: 'Thông tin cá nhân' },
		{ key: '3', label: 'Đổi mật khẩu' },
		{ key: '4', label: 'Xác nhận ca ăn' },
		{ key: '5', label: 'Đăng xuất' },
	];

	const viewProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile', {});
			console.log('/User/ViewProfile', response);
			form.setFieldsValue(response.data.object);
			setAvatar(response.data.object.avatar || '/images/user.jpg'); // Set avatar if exists
			setData(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	useEffect(() => {
		viewProfile();
	}, []);

	return (
		<header className='sticky top-0 z-50 flex items-center justify-between bg-white px-8 py-4 shadow-md'>
			<div className='flex items-center gap-6'>
				<div className='flex items-center gap-4'>
					<span className='h-12 w-12 rounded-full'>
						<Image
							src='/images/logo.png'
							alt='Logo'
							width={40}
							height={40}
							className='mr-2'
						/>
					</span>
					{!collapsed && <h1 className='text-xl font-semibold'>An Anh Catering</h1>}
				</div>
				<div
					onClick={toggleCollapsed}
					className='cursor-pointer'
				>
					{collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
				</div>
			</div>

			<div className='flex items-center space-x-6'>
				<div className='relative'>
					<BellOutlined className='cursor-pointer text-2xl' />
					<div className='absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white'>
						5
					</div>
				</div>
				<Dropdown
					menu={{ items: items, onClick: handleMenuClick }}
					trigger={['click']}
				>
					<div className='flex items-center gap-4'>
						<div className='hidden text-right lg:block'>
							<p className='block text-sm font-medium text-black dark:text-white'>Xin chào !</p>
							<p className='block text-xs'>{data?.fullName}</p>
						</div>
						<div>
							<Avatar
								size='large'
								src={data?.avatar}
								className='cursor-pointer'
							/>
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
			{
				isConfirmMealVisible &&
				<ConfirmMeal handleModalCancel={() => {
					setConfirmMealVisible(false)
				}}
					// id={idFood}
					// idCustomerEdit={idCustomerEdit}
					open={isConfirmMealVisible}
				/>
			}
		</header>
	);
};

export default Header;
