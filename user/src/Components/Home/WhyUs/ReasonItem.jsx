import React from 'react';

export const ReasonItem = ({ text, imgSrc }) => {
	return (
		<div
			className='d-flex align-items-center'
			style={{
				gap: 14,
			}}
		>
			<img
				src={imgSrc}
				alt=''
				style={{
					height: 56,
					aspectRatio: 1,
					padding: 0,
				}}
			/>
			<span>{text}</span>
		</div>
	);
};
