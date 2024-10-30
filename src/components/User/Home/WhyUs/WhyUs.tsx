import React from 'react';
import { ReasonItem } from './ReasonItem';
import Image from 'next/image';

const IMAGE_SRC = '/images/user/home/carousels/1.jpeg';

export const WhyUs = () => {
	return (
		<div className='container mx-auto mt-5'>
			<div className='flex gap-[30px]'>
				<div className='flex-[7]'>
					<p>Vì sao chọn Nai Food</p>
					<h3>LÝ DO CHỌN ĐẶT TIỆC TẠI NAIFOOD</h3>
					<p className='mt-1'>
						Sau đây là những lý do mà khách hàng luôn tin tưởng và ủng hộ Naifood trong thời gian qua. Các bạn hãy xem
						qua để có nhiều thông tin hơn về Naifood khi chọn dịch vụ đặt tiệc của chúng tôi.
					</p>

					<div className='mt-3 flex'>
						<div className='flex flex-1 flex-col gap-[14px]'>
							<ReasonItem
								imgSrc={IMAGE_SRC}
								text={
									'Thực đơn đãi tiệc đa dạng để khách hàng dễ dàng lựa chọn. Nguồn nguyên liệu nhập vào có nguồn góc rõ ràng.'
								}
							/>
							<ReasonItem
								imgSrc={IMAGE_SRC}
								text={
									'Thực đơn đãi tiệc đa dạng để khách hàng dễ dàng lựa chọn. Nguồn nguyên liệu nhập vào có nguồn góc rõ ràng.'
								}
							/>
							<ReasonItem
								imgSrc={IMAGE_SRC}
								text={
									'Thực đơn đãi tiệc đa dạng để khách hàng dễ dàng lựa chọn. Nguồn nguyên liệu nhập vào có nguồn góc rõ ràng.'
								}
							/>
						</div>
						<div
							className='flex flex-col flex-1 gap-[14px]'
						>
							<ReasonItem
								imgSrc={IMAGE_SRC}
								text={
									'Thực đơn đãi tiệc đa dạng để khách hàng dễ dàng lựa chọn. Nguồn nguyên liệu nhập vào có nguồn góc rõ ràng.'
								}
							/>
							<ReasonItem
								imgSrc={IMAGE_SRC}
								text={
									'Thực đơn đãi tiệc đa dạng để khách hàng dễ dàng lựa chọn. Nguồn nguyên liệu nhập vào có nguồn góc rõ ràng.'
								}
							/>
							<ReasonItem
								imgSrc={IMAGE_SRC}
								text={
									'Thực đơn đãi tiệc đa dạng để khách hàng dễ dàng lựa chọn. Nguồn nguyên liệu nhập vào có nguồn góc rõ ràng.'
								}
							/>
						</div>
					</div>
				</div>
				<div className='flex-[3] relative h-[600px]'>
					<Image
						src={'/images/user/home/carousels/1.jpeg'}
						alt=''
						fill
                        style={{objectFit: 'cover'}}
					/>
					{/* <img
						src='https://naifood.cdn.vccloud.vn/wp-content/uploads/2024/06/dich-vu-nau-an-tai-nha-gia-re.jpg'
						alt=''
					/> */}
				</div>
			</div>
		</div>
	);
};
