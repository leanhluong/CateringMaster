import React from 'react';
import { Link } from 'react-router-dom';
import image1 from '/home/services/1.jpg';

export const Services = () => {
	return (
		<div className='container mt-5'>
			<div class='row'>
				<div class='col'>
					<p>Trang An Catering</p>
					<h3>Dịch vụ</h3>
					<p>
						Tràng An Catering chuyên nhận phục vụ các loại hình tiệc lưu động – Đặt Cỗ Tại Nhà 24h. Đặc biệt chúng tôi
						nhận đặt cỗ chỉ từ 01 mâm.
					</p>
					<Link to={'/'}>
						<button
							type='button'
							className='btn btn-primary mt-2'
						>
							Tìm hiểu thêm
						</button>
					</Link>
				</div>
				<div class='col position-relative'>
					<img
						src={image1}
						alt=''
						style={{ width: '100%' }}
					/>
					<Link
						to={'/'}
						className='position-absolute top-0 bottom-0 start-0 end-0 d-flex justify-content-center align-items-end text-decoration-none'
					>
						<p className='mb-3 text-light fs-4 fw-bolder'>Đặt Cỗ Cúng</p>
					</Link>
				</div>
				<div class='col position-relative'>
					<img
						src={image1}
						alt=''
						style={{ width: '100%' }}
					/>
					<Link
						to={'/'}
						className='position-absolute top-0 bottom-0 start-0 end-0 d-flex justify-content-center align-items-end text-decoration-none'
					>
						<p className='mb-3 text-light fs-4 fw-bolder'>Đặt Cỗ Cúng</p>
					</Link>
				</div>
				<div class='col position-relative'>
					<img
						src={image1}
						alt=''
						style={{ width: '100%' }}
					/>
					<Link
						to={'/'}
						className='position-absolute top-0 bottom-0 start-0 end-0 d-flex justify-content-center align-items-end text-decoration-none'
					>
						<p className='mb-3 text-light fs-4 fw-bolder'>Đặt Cỗ Cúng</p>
					</Link>
				</div>
			</div>
		</div>
	);
};
