'use client';
import { Tabs, Card, Collapse, Carousel, Button, TabsProps } from 'antd';
import Image from 'next/image';

const { TabPane } = Tabs;
const { Panel } = Collapse;

export default function MenuPage() {
	const onChange = (key: string) => {};

	const items: TabsProps['items'] = [
		{
			key: '1',
			label: 'Thứ 2',
			children: 'Content of Tab Pane 1',
		},
		{
			key: '2',
			label: 'Thứ 3',
			children: 'Content of Tab Pane 2',
		},
		{
			key: '3',
			label: 'Thứ 4',
			children: 'Content of Tab Pane 3',
		},
    {
			key: '4',
			label: 'Thứ 5',
			children: 'Content of Tab Pane 3',
		},
    {
			key: '5',
			label: 'Thứ 6',
			children: 'Content of Tab Pane 3',
		},
    {
			key: '6',
			label: 'Thứ 7',
			children: 'Content of Tab Pane 3',
		},
	];

	const testimonials = [
		{ name: 'Nguyễn Văn A', feedback: 'Cơm rất ngon, giao hàng nhanh!', image: '/images/logo.png' },
		{ name: 'Trần Thị B', feedback: 'Món ăn rất đa dạng, giá cả hợp lý!', image: '/images/logo.png' },
	];

	const categories = [
		'Menu cố định hàng tuần',
		'Đồ kho',
		'Đồ chiên',
		'Giới thiệu',
		'Món nước',
		'Món canh',
		'Tráng miệng',
		'Luộc - Đồ xào',
	];

	return (
		<div className='bg-gray-50 pb-10 container mx-auto'>
				<div className='relative mb-10'>
					<Image
						src='/images/user/recruitment/bannerTuyenDung.jpg'
						alt='Banner'
						width={1700}
						height={500}
						className='rounded-lg shadow-md'
					/>
					<div className='absolute left-0 top-0 flex h-full w-full flex-col items-center justify-center bg-opacity-40 text-white'>
						<h1 className='text-5xl font-bold'>Cơm Ngon - Chất Lượng - Tận Tâm</h1>
						<p className='mt-4 text-lg'>Đồng hành cùng sức khỏe của bạn với những bữa ăn dinh dưỡng.</p>
						<Button
							type='primary'
							size='large'
							className='mt-6 bg-blue-600 hover:bg-blue-700'
						>
							Xem Thực Đơn
						</Button>
					</div>
				</div>
        <div className='flex min-h-20 flex-col items-center justify-center'>
          <h2 className='my-2 font-bold text-2xl justify-center'>Menu Tuần </h2>
          <Tabs
            className='mt-8'
            defaultActiveKey='1'
            items={items}
            onChange={onChange}
          ></Tabs>
        </div>

				<div className='mt-10'>
					<Collapse accordion>
						{categories.map((category, idx) => (
							<Panel
								header={category}
								key={idx}
							>
								<p className='text-gray-600'>Thông tin chi tiết về {category} sẽ hiển thị ở đây.</p>
							</Panel>
						))}
					</Collapse>
				</div>
				<div className='my-16'>
					<h2 className='mb-10 text-center text-3xl font-bold text-gray-700'>Khách Hàng Nói Gì</h2>
					<Carousel
						autoplay
						arrows
					>
						{testimonials.map((testimonial, idx) => (
							<div
								key={idx}
								className='rounded-lg bg-gray-300 p-8 text-center shadow-lg'
							>
								<Image
									src={testimonial.image}
									alt={testimonial.name}
									width={80}
									height={80}
									className='mx-auto mb-4 rounded-full'
								/>
								<p className='italic text-gray-600'>&quot;{testimonial.feedback}&quot;</p>
								<h3 className='mt-4 text-lg font-bold'>{testimonial.name}</h3>
							</div>
						))}
					</Carousel>
				</div>
		</div>
	);
}
