import React from 'react';

export const ImageResponsive = ({ width, imgSrc, ratio = 1, altText }) => {
	const paddingTop = (() => {
		if (ratio === 1) return '100%';
		return '100%';
	})();

	return (
		<div style={{ width }}>
			<div
				style={{
					position: 'relative',
					width: '100%',
					paddingTop,
				}}
			>
				<img
					src={imgSrc}
					alt={altText}
				/>
			</div>
		</div>
	);
};
