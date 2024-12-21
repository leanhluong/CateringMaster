'use client';
import { ReactNode, useState, useEffect } from 'react';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import clsx from 'clsx';
import Sidebar from '@/components/Sidebar';

const AdminLayout = ({ children }: { children: ReactNode }) => {
	const [collapsed, setCollapsed] = useState(false);
	const [hydrated, setHydrated] = useState(false);

	// Đảm bảo hydration hoàn tất trước khi hiển thị giao diện phụ thuộc trạng thái
	useEffect(() => {
		setHydrated(true);
	}, []);

	const toggleCollapsed = () => {
		setCollapsed(!collapsed);
	};

	if (!hydrated) return null; // Tránh render cho đến khi hydration hoàn tất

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
		</div>
	);
};

export default AdminLayout;
