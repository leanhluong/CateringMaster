import BlogDetail from '@/components/Gues/BlogDetail/BlogDetail';
import React, { Suspense } from 'react';

const page = () => {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<BlogDetail />
		</Suspense>
	);
};

export default page;
