import React from 'react';
import { ReasonItem } from './ReasonItem';
import Image from 'next/image';
import {
	SafetyCertificateOutlined,
	ToolOutlined,
	TeamOutlined,
	ThunderboltOutlined,
	DollarCircleOutlined,
	CustomerServiceOutlined,
} from '@ant-design/icons';
import { SectionTitle } from '../../ui/SectionTitle';

export const WhyUs = () => {
	return (
		<div className='container mx-auto mt-10 px-4'>
			<div className='flex gap-[30px]'>
				<div className='flex-[7] py-10'>
					<SectionTitle
						title='Vì sao chọn An Anh'
						className='mb-0'
					/>
					<h3 className='font-semiBold mb-2 text-xl'>LÝ DO CHỌN CƠM CÔNG NGHIỆP TẠI AN ANH</h3>
					<p className='mt-1'>
						Sau đây là những lý do mà khách hàng luôn tin tưởng và ủng hộ An Anh trong thời gian qua. Các bạn hãy xem
						qua để có nhiều thông tin hơn về An Anh khi chọn dịch vụ cơm công nghiệp của chúng tôi.
					</p>

					<div className='mt-3 flex'>
						<div className='flex flex-1 flex-col gap-[14px]'>
							<div className='flex items-start gap-4'>
								<ReasonItem
									renderIcon={() => <SafetyCertificateOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
									text='Nguồn nguyên liệu đảm bảo vệ sinh.'
								/>
							</div>
							<div className='flex items-start gap-4'>
								<ReasonItem
									renderIcon={() => <ToolOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
									text='Trang thiết bị mới và hiện đại.'
								/>

								<p className='text-gray-700'></p>
							</div>
							<div className='flex items-start gap-4'>
								<ReasonItem
									renderIcon={() => <TeamOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
									text='Đội ngũ nhân viên có chuyên môn cao.'
								/>
							</div>
						</div>
						<div className='flex flex-1 flex-col gap-[14px]'>
							<div className='flex items-start gap-4'>
								<ReasonItem
									renderIcon={() => <ThunderboltOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
									text='Dịch vụ nhanh chóng và uy tín.'
								/>
							</div>
							<div className='flex items-start gap-4'>
								<ReasonItem
									renderIcon={() => <DollarCircleOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
									text='Giá thành tốt nhất thị trường.'
								/>
							</div>
							<div className='flex items-start gap-4'>
								<ReasonItem
									renderIcon={() => <CustomerServiceOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
									text='Hỗ trợ nhanh chóng và nhiệt tình 24/7.'
								/>
							</div>
						</div>
					</div>
				</div>
				<div className='relative flex-[3]'>
					<Image
						src={'/images/user/home/carousels/1.jpeg'}
						alt=''
						fill
						className='object-left object-cover'
					/>
				</div>
			</div>
		</div>
	);
};
