import { Button } from 'antd';
import Image from 'next/image';
import Link from 'next/link';

export const Services = () => {
	return (
		<div className='container mx-auto mt-5'>
			<div className='flex gap-10'>
				<div className='flex-1'>
					<p>Trang An Catering</p>
					<h3>Dịch vụ</h3>
					<p>
						Tràng An Catering chuyên nhận phục vụ các loại hình tiệc lưu động – Đặt Cỗ Tại Nhà 24h. Đặc biệt chúng tôi
						nhận đặt cỗ chỉ từ 01 mâm.
					</p>
					<Link href={'/'}>
						<Button type='primary'>Tìm hiểu thêm</Button>
					</Link>
				</div>
				<div className='aspect-square flex-1'>
					<div className='relative pt-[100%]'>
						<Image
							src={'/images/user/home/carousels/1.jpeg'}
							alt=''
							fill
						/>
						<Link
							href={'/'}
							className='absolute bottom-0 end-0 start-0 top-0 flex items-end justify-center'
						>
							<p className='text-2xl mb-3 font-bold text-white'>Đặt Cỗ Cúng</p>
						</Link>
					</div>
				</div>
				<div className='aspect-square flex-1'>
					<div className='relative pt-[100%]'>
						<Image
							src={'/images/user/home/carousels/1.jpeg'}
							alt=''
							fill
						/>
						<Link
							href={'/'}
							className='absolute bottom-0 end-0 start-0 top-0 flex items-end justify-center'
						>
							<p className='text-2xl mb-3 font-bold text-white'>Đặt Cỗ Cúng</p>
						</Link>
					</div>
				</div>
				<div className='aspect-square flex-1'>
					<div className='relative pt-[100%]'>
						<Image
							src={'/images/user/home/carousels/1.jpeg'}
							alt=''
							fill
						/>
						<Link
							href={'/'}
							className='absolute bottom-0 end-0 start-0 top-0 flex items-end justify-center'
						>
							<p className='text-2xl mb-3 font-bold text-white'>Đặt Cỗ Cúng</p>
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
};
