import Image from 'next/image';
import React from 'react';
import { SectionTitle } from '../../ui/SectionTitle';
import Link from 'next/link';
import { Button } from 'antd';

export const About = () => {
	return (
		<div className='container mx-auto mt-5'>
			<div className='flex gap-10'>
				<div className='flex-1'>
					<div className='relative pt-[65%]'>
						<Image
							src={'/images/user/home/carousels/1.jpeg'}
							alt=''
							fill
						/>
					</div>
				</div>
				<div className='flex-1'>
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
					<Button
                    type='primary'
					>
						<Link
							href={'/'}
							style={{
								color: '#fff',
							}}
						>
							Tim hieu them
						</Link>
					</Button>
				</div>
			</div>
		</div>
	);
};
