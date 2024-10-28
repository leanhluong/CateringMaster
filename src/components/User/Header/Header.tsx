import Image from 'next/image';
import React from 'react';

export const Header = () => {
	return (
		<div className='h-14 bg-slate-300'>
			<div className='container mx-auto h-full'>
				<div className='relative aspect-square h-full'>
					<Image
						src={'/images/user/logo.jpg'}
						fill
						alt='Logo'
					/>
				</div>
			</div>
		</div>
	);
};
