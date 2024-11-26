'use client';
import { ReactNode, useState } from 'react';
import Header from '../../../components/Header';
import Sidebar from '../components/CustomerSidebar';
import Footer from '../../../components/Footer';
import clsx from 'clsx';

const CustomerLayout = ({ children }: { children: ReactNode }) => {
	const [collapsed, setCollapsed] = useState(false);
	const toggleCollapsed = () => {
		setCollapsed(!collapsed);
	};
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

export default CustomerLayout;
