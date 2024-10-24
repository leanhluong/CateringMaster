import React from 'react';
import { About } from '../../Components/Home/About';
import { Carousel } from '../../Components/Home/Carousel';
import { Contact } from '../../Components/Home/Contact';
import { News } from '../../Components/Home/News/News';
import { Services } from '../../Components/Home/Services';
import { WhyUs } from '../../Components/Home/WhyUs';

export const Home = () => {
	return (
		<div>
			<Carousel />
			<About />
			<Services />
			<WhyUs />
			<News />
			<Contact />
		</div>
	);
};
