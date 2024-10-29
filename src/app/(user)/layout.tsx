import { Header } from '../../components/User/Header';
import { Footer } from '../../components/User/Footer';

import React, { ReactNode } from 'react';

const layout = ({ children }: { children: ReactNode }) => {
	return (
		<>
			<Header />
			{children}
			<Footer />

		</>
	);
};

export default layout;
