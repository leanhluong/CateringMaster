import React from 'react';
import { About } from '../../Components/Home/About';
import { Carousel } from '../../Components/Home/Carousel';

export const Home = () => {
	return (
		<div>
			<Carousel />
			<About />
		</div>
	);
};
