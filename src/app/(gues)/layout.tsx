import { Header } from '../../components/Gues/Header';
import { Footer } from '../../components/Gues/Footer';

import React, { ReactNode } from 'react';
import FloatingContactButtons from '@/components/Gues/FloatingContactButtons/FloatingContactButtons';

const layout = ({ children }: { children: ReactNode }) => {
	return (
		<>
			<Header />
			<div className='mt-14'>{children}</div>
			<Footer />
			<FloatingContactButtons />
		</>
	);
};

export default layout;
