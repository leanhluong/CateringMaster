import React from 'react';
import { Link } from 'react-router-dom';
import styles from './navigationDropdown.module.scss';

export const NavigationDropdown = ({ label, className, dropdownList }) => {
	return (
		<div className={`${className} ${styles['navigation-dropdown-wrapper']}`}>
			<div className='label-wrapper'>
				<p>{label}</p>
				<i class='bi bi-caret-down-fill'></i>
			</div>
			<div className='dropdown'>
				{dropdownList.map((item) => (
					<Link
						className='dropdown-item'
						to={item.href}
					>
						{item.label}
					</Link>
				))}
			</div>
		</div>
	);
};
