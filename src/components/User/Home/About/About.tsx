import React from 'react';
import { Link } from 'react-router-dom';
import { SectionTitle } from '../../ui/SectionTitle/SectionTitle';
import image from '/home/about/1.jpg';

export const About = () => {
	return (
		<div className="container mx-auto mt-5">
			<div className="flex gap-10">
				<div className="flex-1">
					<div className="relative pt-[73.31%]">
						<img
							src={image}
							alt=""
							className="absolute top-0 left-0 w-full h-full object-cover"
						/>
					</div>
				</div>
				<div className="flex-1">
					<SectionTitle title={'Ve chung toi'} />
					<p className="text-gray-800">
						Tràng An Catering hoạt động theo 4 giá trị cốt lõi: SANG TRỌNG – CHUYÊN NGHIỆP – TINH TẾ – VĂN MINH. Chúng
						tôi không ngừng đổi mới và nâng cao chất lượng dịch vụ từ không gian cho đến cung cách phục vụ để mỗi bữa
						tiệc, mỗi sự kiện đều diễn ra hoàn hảo, vui vẻ và mang lại đầy đủ ý nghĩa.
					</p>
					<p className="my-2 text-gray-800">
						Với thông điệp “Enjoy Happy Time” – Tràng An Catering là lựa chọn hoàn hảo cho bữa tiệc của gia đình bạn để
						tận hưởng hạnh phúc trọn vẹn.
					</p>
					<button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">
						<Link
							to={'/'}
							className="text-white no-underline"
						>
							Tim hieu them
						</Link>
					</button>
				</div>
			</div>
		</div>
	);
};
