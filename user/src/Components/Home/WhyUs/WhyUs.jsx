import React from 'react';
import { ReasonItem } from './ReasonItem';

const IMAGE_SRC = 'https://naifood.cdn.vccloud.vn/wp-content/uploads/2024/06/Frame-1000015948.png';

export const WhyUs = () => {
	return (
		<div className='container mt-5'>
			<div
				className='d-flex'
				style={{ gap: 30 }}
			>
				<div
					style={{
						flex: 7,
					}}
				>
					<p>Vì sao chọn Nai Food</p>
					<h3>LÝ DO CHỌN ĐẶT TIỆC TẠI NAIFOOD</h3>
					<p className='mt-1'>
						Sau đây là những lý do mà khách hàng luôn tin tưởng và ủng hộ Naifood trong thời gian qua. Các bạn hãy xem
						qua để có nhiều thông tin hơn về Naifood khi chọn dịch vụ đặt tiệc của chúng tôi.
					</p>

					<div className='d-flex mt-3'>
						<div
							className='d-flex flex-column'
							style={{
								flex: 1,
								gap: 14,
							}}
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
						<div
							className='d-flex flex-column'
							style={{
								flex: 1,
								gap: 14,
							}}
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
				<div
					style={{
						flex: 3,
						height: '100%',
					}}
				>
					<img
						src='https://naifood.cdn.vccloud.vn/wp-content/uploads/2024/06/dich-vu-nau-an-tai-nha-gia-re.jpg'
						alt=''
					/>
				</div>
			</div>
		</div>
	);
};
