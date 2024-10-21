import React from 'react';
import { Link } from 'react-router-dom';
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
				<div
					className='d-flex'
					style={{ gap: 12 }}
				>
					<Link
						to={'/'}
						className='login-link'
					>
						Dang nhap/Dang ky
					</Link>
					<button className='cart-button'>
						<i class='bi bi-cart3'></i>
					</button>
				</div>
			</div>
		</header>
	);
};
