'use client';
import { ReactNode, useState, useEffect } from 'react';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import clsx from 'clsx';
import Sidebar from '@/components/Sidebar';
import FloatingContactButtons from '@/components/FloatingContactButtons/FloatingContactButtons';
import { getCookie } from 'cookies-next';
import { message } from 'antd';
import { useRouter } from 'next/navigation';

const CustomerLayout = ({ children }: { children: ReactNode }) => {
	const [collapsed, setCollapsed] = useState(false);
	const [hydrated, setHydrated] = useState(false);
	const router = useRouter();

	useEffect(() => {
		const roleType = getCookie('roleType')?.toString();

		if (!roleType) {
			message.error('Hãy đăng nhập để thực hiện các chức năng của hệ thống', 3);
			router.push('/login');
		} else if (roleType !== '2') {
			message.error('Bạn không có quyền', 3);
			router.back();
		} else {
			setHydrated(true);
		}
	}, [router]);

	const toggleCollapsed = () => {
		setCollapsed(!collapsed);
	};

	if (!hydrated) return null; 

	return (
		<div className='flex min-h-screen flex-col'>
			<Header
				collapsed={collapsed}
				toggleCollapsed={toggleCollapsed}
			/>
			<div>
				<Sidebar collapsed={collapsed} />
			</div>
			<main className='flex-1'>
				<div className={clsx('', collapsed ? 'ml-20' : 'ml-64')}>{children}</div>
			</main>
			<Footer />
			<FloatingContactButtons />
		</div>
	);
};

export default CustomerLayout;

