import { ReactNode } from 'react';

interface ReasonItemProps {
	text?: string;
	renderIcon?: () => ReactNode;
}

export const ReasonItem = ({ text, renderIcon }: ReasonItemProps) => {
	return (
		<>
			{renderIcon?.()}
			<p className='text-gray-700'>{text}</p>
		</>
	);
};
