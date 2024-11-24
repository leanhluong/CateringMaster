import { Header } from '../../components/Gues/Header';
import { Footer } from '../../components/Gues/Footer';

import React, { ReactNode } from 'react';
import FloatingContactButtons from '@/components/Gues/FloatingContactButtons/FloatingContactButtons';

const layout = ({ children }: { children: ReactNode }) => {
	return (
		<div className='flex flex-col min-h-screen'>
			<Header />
			<div className='mt-14 flex-1'>{children}</div>
			<Footer />
			<FloatingContactButtons />
		</div>
	);
};

export default layout;
