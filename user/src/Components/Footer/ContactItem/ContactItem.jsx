import React from 'react';
import styles from './contactItem.module.scss';

export const ContactItem = ({ renderIcon, text }) => {
	return (
		<div className={`${styles['contact-item-wrapper']} d-flex`}>
			{renderIcon()}
			<p>{text}</p>
		</div>
	);
};
