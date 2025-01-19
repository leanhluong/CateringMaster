import { Button } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import { SectionTitle } from '../../ui/SectionTitle';

export const Services = () => {
	return (
		<div className='container mx-auto mt-10 px-4'>
			<div className='flex gap-10'>
				<div className='flex-1'>
					<SectionTitle
						title='An Anh Catering'
						className='mb-0'
					/>
					<h3 className='font-semiBold mb-2 text-xl'>Dịch vụ xuất ăn</h3>
					<p className='mb-2.5'>An Anh Catering chuyên nhận phục vụ các loại hình cơm công nghiệp.</p>
					<Link href={'/'}>
						<Button type='primary'>Tìm hiểu thêm</Button>
					</Link>
				</div>
				<div className='aspect-square flex-1'>
					<div className='relative pt-[100%]'>
						<Image
							src={'/images/user/introduction/cty/cty11.png'}
							alt=''
							fill
							className='object-cover'
						/>
						<Link
							href={'/'}
							className='absolute bottom-0 end-0 start-0 top-0 flex items-end justify-center'
						>
							<p className='mb-3 text-center text-2xl font-bold text-white'>Suất ăn công nghiệp </p>
						</Link>
					</div>
				</div>
				<div className='aspect-square flex-1'>
					<div className='relative pt-[100%]'>
						<Image
							src={'/images/user/introduction/cty/cty12.png'}
							alt=''
							fill
							className='object-cover'
						/>
						<Link
							href={'/'}
							className='absolute bottom-0 end-0 start-0 top-0 flex items-end justify-center'
						>
							<p className='mb-3 text-center text-2xl font-bold text-white'>Cơm trưa văn phòng</p>
						</Link>
					</div>
				</div>
				<div className='aspect-square flex-1'>
					<div className='relative pt-[100%]'>
						<Image
							src={'/images/user/introduction/cty/cty13.png'}
							alt=''
							fill
							className='object-cover'
						/>
						<Link
							href={'/'}
							className='absolute bottom-0 end-0 start-0 top-0 flex items-end justify-center'
						>
							<p className='mb-3 text-center text-2xl font-bold text-white'>Suất ăn trong các trường học</p>
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
};
