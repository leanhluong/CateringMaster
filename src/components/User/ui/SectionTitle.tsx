import { twMerge } from 'tailwind-merge';

interface SectionTitleProps {
	title?: string;
	className?: string;
}

export const SectionTitle = ({ title, className }: SectionTitleProps) => {
	return <h2 className={twMerge('mb-2 text-2xl font-bold uppercase', className)}>{title}</h2>;
};
