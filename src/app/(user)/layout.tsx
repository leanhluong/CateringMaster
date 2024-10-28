import { Header } from '@/components/User/Header';
import React, { ReactNode } from 'react';

const layout = ({ children }: { children: ReactNode }) => {
	return (
		<>
			<Header />
			{children}
		</>
	);
};

export default layout;
