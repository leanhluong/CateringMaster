'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MenuProps, Dropdown, Button } from 'antd';
import { DownOutlined, UserOutlined, GlobalOutlined } from '@ant-design/icons';
import { usePathname, useRouter } from 'next/navigation';

export const Header = () => {
	const router = useRouter();
	const pathname = usePathname();

	const [currentLanguage, setCurrentLanguage] = useState<'vi' | 'en'>('vi');

	const handleLanguageChange = (key: 'vi' | 'en') => {
		setCurrentLanguage(key);
		router.push(`?lang=${key}`);
	};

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

	const menuNgonNguItems: MenuProps['items'] = [
		{
			key: 'vi',
			label: (
				<div
					className='flex'
					onClick={() => handleLanguageChange('vi')}
				>
					<Image
						src='/images/flags/vietnam.png'
						width={22}
						height={12}
						alt='Tiếng Việt'
						className='w-min-[50]'
					/>
					<p className='ml-4'>Tiếng Việt</p>
				</div>
			),
		},
		{
			key: 'en',
			label: (
				<div
					className='flex'
					onClick={() => handleLanguageChange('en')}
				>
					<Image
						src='/images/flags/usa.png'
						width={22}
						height={12}
						alt='English'
					/>
					<span className='ml-4'>English</span>
				</div>
			),
		},
	];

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
					<Link
						className={isActive('/menu')}
						href='/menu'
					>
						Thực đơn
					</Link>
					<Link
						className={isActive('/blogs')}
						href='/blogs'
					>
						Tin tức
					</Link>
					<Link
						className={isActive('/customer')}
						href='/customer'
					>
						Khách hàng
					</Link>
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

				<div className='flex items-center space-x-4'>
					{/* <Link
						className={isActive('/login')}
						href='/login'
					>
						<UserOutlined />
						<span className='ml-1'>Đăng ký / Đăng nhập</span>
					</Link> */}
					<Dropdown menu={{ items: menuNgonNguItems }}>
						<Button type='link'>
							<Image
								src={`/images/flags/${currentLanguage === 'vi' ? 'vietnam' : 'usa'}.png`}
								width={24}
								height={16}
								alt='Ngôn ngữ'
							/>
							<span className='ml-2'>{currentLanguage === 'vi' ? 'Tiếng Việt' : 'English'}</span>
							<DownOutlined />
						</Button>
					</Dropdown>
				</div>
			</div>
		</div>
	);
};

export default Header;
``;
