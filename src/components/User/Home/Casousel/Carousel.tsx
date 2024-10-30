import React from 'react';
import { Carousel } from 'antd';
import Image from 'next/image';

const IMAGES = ['/images/user/nencontact.jpg', '/images/user/nencontact.jpg', '/images/user/nencontact.jpg'];

export const ImageCarousel = () => {
	return (
		<Carousel autoplay>
			{IMAGES.map((item, index) => (
				<div key={index} style={{ position: 'relative', width: '100%', height: '500px' }}>
					<Image
						src={item}
						alt={`carousel-image-${index}`}
						fill // Thay cho layout="fill"
						style={{ objectFit: 'cover' }} // Thay cho objectFit="cover"
					/>
				</div>
			))}
		</Carousel>
	);
};

export default ImageCarousel;
