import { About, Contact, News, Services, WhyUs } from '@/components/Gues/Home';
import { ImageCarousel } from '@/components/Gues/Home/Casousel';
import React from 'react';

const page = () => {
	return (
		<div>
			<ImageCarousel />
			<About />
			<Services />
			<WhyUs />
			<News />
			<Contact />
		</div>
	);
};

export default page;
