import React from 'react';
import styles from './header.module.scss';
import { Navigation } from './Navigation';
import logoImage from '/logo.png';

export const Header = () => {
	return (
		<header className={`${styles['header-wrapper']}`}>
			<div className='header-content container'>
				<img
					className='logo'
					src={logoImage}
					alt=''
				/>
				<Navigation />
			</div>
		</header>
	);
};
