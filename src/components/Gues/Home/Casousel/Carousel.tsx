import React from 'react';
import { Carousel } from 'antd';
import Image from 'next/image';

const IMAGES = [
	'/images/user/contact/1.png',
	'/images/user/contact/2.png',
	'/images/user/contact/3.png',
];

export const ImageCarousel = () => {
	return (
		<Carousel
			arrows
			autoplay
		>
			{IMAGES.map((item, index) => (
				<div
					key={index}
					className='relative w-full pt-[56.65%] 2xl:pt-[33.33%]'
				>
					<Image
						src={item}
						alt={`carousel-image-${index}`}
						fill
						style={{ objectFit: 'cover' }}
					/>
				</div>
			))}
		</Carousel>
	);
};

export default ImageCarousel;
