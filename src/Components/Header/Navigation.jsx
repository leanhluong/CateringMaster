import React from 'react';
import { Link } from 'react-router-dom';
import { NavigationDropdown } from './NavigationDropdown/NavigationDropdown';

const NAVIGATION_ITEMS = new Array(5).fill(0).map((_, index) => ({ label: index, href: index.toString() }));

export const Navigation = () => {
	return (
		<div
			className='d-flex'
			style={{ gap: 12 }}
		>
			<Link
				className='navigation-item'
				to={'/trang-chu'}
			>
				Trang chu
			</Link>
			<NavigationDropdown
				className={'navigation-item'}
				label={'Gioi thieu'}
				dropdownList={NAVIGATION_ITEMS}
			/>
			<NavigationDropdown
				className={'navigation-item'}
				label={'Dich vu'}
				dropdownList={NAVIGATION_ITEMS}
			/>
			<Link
				className='navigation-item'
				to={'/tin-tuc'}
			>
				Tin tuc
			</Link>
			<Link
				className='navigation-item'
				to={'/khach-hang'}
			>
				Khach hang
			</Link>
			<Link
				className='navigation-item'
				to={'/lien-he'}
			>
				Lien he
			</Link>
		</div>
	);
};
