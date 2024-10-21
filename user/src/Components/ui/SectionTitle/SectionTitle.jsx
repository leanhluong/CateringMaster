import React from 'react';

export const SectionTitle = ({ title, style }) => {
	return (
		<p
			style={{
				fontSize: 18,
				textTransform: 'uppercase',
				fontWeight: 700,
				color: 'var(--bs-red)',
				margin: '20px 0',
				...style,
			}}
		>
			{title}
		</p>
	);
};
