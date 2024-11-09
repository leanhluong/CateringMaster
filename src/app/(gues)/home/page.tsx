import { About } from '@/components/Gues/Home/About';
import { ImageCarousel } from '@/components/Gues/Home/Casousel';
import { Contact } from '@/components/Gues/Home/Contact';
import { News } from '@/components/Gues/Home/News';
import { Services } from '@/components/Gues/Home/Services';
import { WhyUs } from '@/components/Gues/Home/WhyUs';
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
