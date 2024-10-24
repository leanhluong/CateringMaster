import React from 'react';
import { Link } from 'react-router-dom';
import { SectionTitle } from '../../ui/SectionTitle/SectionTitle';
import image from '/home/about/1.jpg';

export const About = () => {
	return (
		<div className='container mt-5'>
			<div
				className='d-flex'
				style={{ gap: 40 }}
			>
				<div style={{ flex: 1 }}>
					<div style={{ position: 'relative', paddingTop: '73.31%' }}>
						<img
							src={image}
							alt=''
							style={{
								position: 'absolute',
								width: '100%',
								height: '100%',
								top: 0,
								left: 0,
								objectFit: 'cover',
							}}
						/>
					</div>
				</div>
				<div style={{ flex: 1 }}>
					<SectionTitle title={'Ve chung toi'} />
					<p>
						Tràng An Catering hoạt động theo 4 giá trị cốt lõi: SANG TRỌNG – CHUYÊN NGHIỆP – TINH TẾ – VĂN MINH. Chúng
						tôi không ngừng đổi mới và nâng cao chất lượng dịch vụ từ không gian cho đến cung cách phục vụ để mỗi bữa
						tiệc, mỗi sự kiện đều diễn ra hoàn hảo, vui vẻ và mang lại đầy đủ ý nghĩa.
					</p>
					<p style={{ margin: '10px 0' }}>
						Với thông điệp “Enjoy Happy Time” – Tràng An Catering là lựa chọn hoàn hảo cho bữa tiệc của gia đình bạn để
						tận hưởng hạnh phúc trọn vẹn.
					</p>
					<button
						type='button'
						className='btn btn-danger'
					>
						<Link
							to={'/'}
							style={{
								color: '#fff',
							}}
						>
							Tim hieu them
						</Link>
					</button>
				</div>
			</div>
		</div>
	);
};
