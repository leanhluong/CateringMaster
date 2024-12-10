import React from 'react';
import { Modal, Table, Tag, Row, Col, Typography, Divider, Badge } from 'antd';
import { render } from 'react-dom';

const { Title, Text } = Typography;

interface FoodDetailsModalProps {
	isVisible: boolean;
	onClose: () => void;
}

const food = {
	name: 'Thịt Ngon',
	image: '/images/logo.png',
	category: 'Món mặn',
	tags: ['Thịt', 'Rau', 'Bột'],
	createBy: 'Lê Anh Lương',
	isActive: true,
	date: '2017-12',
	price: 1000,
	ingredients: [
		{ key: 1, ingredient: 'Thịt', quantity: '50', unit: 'g' },
		{ key: 2, ingredient: 'Rau', quantity: '30', unit: 'g' },
		{ key: 3, ingredient: 'Bột', quantity: '20', unit: 'g' },
	],
};

const FoodDetailsModal: React.FC<FoodDetailsModalProps> = ({ isVisible, onClose }) => {
	const columns = [
		{
			title: 'Nguyên liệu',
			dataIndex: 'ingredient',
			key: 'ingredient',
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (_: any, record: any) => (
				<span>
					{' '}
					{record.quantity} {record.unit}
				</span>
			),
		},
	];

	return (
		<Modal
			open={isVisible}
			title={
				<Title
					level={3}
					className='bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent'
				>
					{food.name}
				</Title>
			}
			onCancel={onClose}
			footer={null}
			width='60%'
			className='rounded-xl shadow-2xl'
		>
			<Row
				gutter={[16, 16]}
				className='rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 p-6 shadow-lg'
			>
				<Col
					span={8}
					className='flex items-center justify-center'
				>
					<img
						src={food.image}
						alt={food.name}
						className='h-auto w-full rounded-lg border border-gray-300 shadow-lg transition-shadow duration-300 hover:shadow-2xl'
					/>
				</Col>
				<Col
					span={16}
					className='space-y-4'
				>
					<Title
						level={4}
						className='font-bold text-gray-900'
					>
						{food.name}
					</Title>
					<Text className='text-gray-700'>
						Danh mục: <span className='font-medium text-purple-500'>{food.category}</span>
					</Text>
					<br />
					<Text className='text-gray-700'>
						Tạo bởi: <span className='font-medium text-blue-500'>{food.createBy}</span>
					</Text>
					<br />
					<Text className='text-gray-700'>
						Ngày tạo: <span className='font-medium text-green-500'>{food.date}</span>
					</Text>
					<br />
					<Text className='text-gray-700'>
						Trạng thái:{' '}
						{food.isActive ? (
							<Badge
								status='processing'
								text='Hoạt động'
							/>
						) : (
							<Badge
								status='default'
								text='Ngừng sản xuất'
							/>
						)}
					</Text>
					<Divider />
					<div>
						<h2 className='text-lg font-semibold text-gray-900'>Nguyên Liệu cần để nấu:</h2>
						<div className='flex flex-wrap gap-3'>
							{food.tags.map((tag) => (
								<Tag
									key={tag}
									color='cyan'
									className='text-sm font-medium transition-colors duration-300 hover:bg-cyan-600'
								>
									{tag}
								</Tag>
							))}
						</div>
					</div>
				</Col>
			</Row>

			<Divider className='border-gray-300' />

			<Row>
				<Col span={24}>
					<Title
						level={5}
						className='font-semibold text-gray-900'
					>
						Công thức Nguyên liệu cho <span className='text-red-500'>{food.price} VND</span>
					</Title>
					<Table
						dataSource={food.ingredients}
						columns={columns}
						pagination={false}
						bordered
						size='middle'
						className='rounded-lg border-gray-300 shadow-lg transition-shadow duration-300 hover:shadow-xl'
					/>
				</Col>
			</Row>
		</Modal>
	);
};

export default FoodDetailsModal;
