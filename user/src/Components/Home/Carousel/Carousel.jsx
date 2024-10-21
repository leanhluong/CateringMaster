import React from 'react';
import image1 from '/home/carousels/1.jpeg';
import image2 from '/home/carousels/2.jpeg';
import image3 from '/home/carousels/3.png';

const IMAGES = [image1, image2, image3];

export const Carousel = () => {
	return (
		<div
			id='carouselExample'
			class='carousel slide'
		>
			<div class='carousel-inner'>
				{IMAGES.map((item) => (
					<div
						class='carousel-item active'
						key={item}
						style={{ position: 'relative', paddingTop: '40%' }}
					>
						<img
							src={item}
							alt='...'
							style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, objectFit: 'cover' }}
						/>
					</div>
				))}
			</div>
			<button
				class='carousel-control-prev'
				type='button'
				data-bs-target='#carouselExample'
				data-bs-slide='prev'
			>
				<span
					class='carousel-control-prev-icon'
					aria-hidden='true'
				></span>
				<span class='visually-hidden'>Previous</span>
			</button>
			<button
				class='carousel-control-next'
				type='button'
				data-bs-target='#carouselExample'
				data-bs-slide='next'
			>
				<span
					class='carousel-control-next-icon'
					aria-hidden='true'
				></span>
				<span class='visually-hidden'>Next</span>
			</button>
		</div>
	);
};
