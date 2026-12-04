'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MenuProps, Dropdown, Button, Avatar, message } from 'antd';
import { DownOutlined, UserOutlined, GlobalOutlined, SettingOutlined, LockOutlined, LogoutOutlined } from '@ant-design/icons';
import { usePathname, useRouter } from 'next/navigation';
import { getCookie } from 'cookies-next';
import fetcher from '@/api/fetcher';
import { ENDPOINTS } from '@/api/constants';
import { parseResponseBody } from '@/api/util';
import EditProfileModal from '@/components/Profile/EditProfileModel';
import ChangePasswordModal from '@/components/Authentication/ChangePassword/ChangePasswordModel';
import axiosInstance from '@/api/axiosInstance';

export const Header = () => {
	const router = useRouter();
	const pathname = usePathname();
	const [data, setData] = useState<any>();
	const [isProfileModalVisible, setProfileModalVisible] = useState(false);
	const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);
	const getRole = getCookie('roleType')?.toString();

	const [avatar, setAvatar] = useState('/images/user.jpg');

	const items: MenuProps['items'] = [
		{ key: '1', label: 'My Account', icon: <SettingOutlined />, disabled: true },
		{ type: 'divider' },
		{ key: '2', label: 'Thông tin cá nhân', icon: <UserOutlined /> },
		{ key: '3', label: 'Đổi mật khẩu', icon: <LockOutlined /> },
		// ...(getRole === '2' ? [{ key: '4', label: 'Xác nhận ca ăn', icon: <CheckCircleOutlined /> }] : []),
		{ type: 'divider' },
		{ key: '5', label: 'Đăng xuất', icon: <LogoutOutlined /> },
	];

	const menuDichVuItems: MenuProps['items'] = [
		{
			key: '1',
			label: <Link href='/services/service-1'>Dịch vụ 1</Link>,
		},
		{
			key: '2',
			label: <Link href='/services/service-2'>Dịch vụ 2</Link>,
		},
	];

	const handleMenuClick = ({ key }: any) => {
		if (key === '2') {
			setProfileModalVisible(true);
		} else if (key === '3') {
			setPasswordModalVisible(true);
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

	const viewProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile', {});
			setAvatar(response.data.object.avatar || '/images/user.jpg');
			setData(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	useEffect(() => {
		viewProfile();
	}, []);

	const isActive = (link: string) =>
		pathname === link ? 'text-yellow-400 font-bold' : 'text-black hover:text-yellow-400';

	return (
		<div className='fixed top-0 z-50 w-full bg-white shadow-md'>
			<div className='container mx-auto flex items-center justify-between px-4 py-3'>
				<Link href='/home'>
					<div className='flex cursor-pointer items-center'>
						<div className='relative aspect-square h-full w-14'>
							<Image
								src='/images/user/header/logo.jpg'
								fill
								alt='Logo'
								className='object-contain'
								priority
							/>
						</div>
						<span className='ml-2 text-xl font-bold'>An Anh Catering</span>
					</div>
				</Link>

				<div className='flex items-center space-x-4'>
					<Link
						className={isActive('/home')}
						href='/home'
					>
						Trang chủ
					</Link>
					<Link
						className={isActive('/introduction')}
						href='/introduction'
					>
						Giới thiệu
					</Link>
					{/* <Dropdown menu={{ items: menuDichVuItems }}>
						<Link
							href='/services'
							className={`${isActive('/services')} flex items-center`}
						>
							Dịch vụ <DownOutlined />
						</Link>
					</Dropdown> */}
					{/* <Link
						className={isActive('/menu')}
						href='/menu'
					>
						Thực đơn
					</Link> */}
					<Link
						className={isActive('/blogs')}
						href='/blogs'
					>
						Tin tức
					</Link>
					{/* <Link
						className={isActive('/customer')}
						href='/customer'
					>
						Khách hàng
					</Link> */}
					<Link
						className={isActive('/recruitment')}
						href='/recruitment'
					>
						Tuyển dụng
					</Link>
					<Link
						className={isActive('/contact')}
						href='/contact'
					>
						Liên hệ
					</Link>
				</div>

				<div className='flex items-center space-x-4 mr-7'>

					{data ?
						(<Dropdown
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
								</div>
							</div>
						</Dropdown>)
						: (<Link
							className={isActive('/login')}
							href='/login'
						>
							<UserOutlined />
							<span className='ml-1'>Đăng nhập</span>
						</Link>)}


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
				</div>
			</div>
		</div>
	);
};

export default Header;
