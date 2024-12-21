import React, { useEffect, useState } from 'react';
import { Modal, Table, Tag, Row, Col, Typography, Divider, Badge, message } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import fetcher from '@/api/fetcher';

const { Title, Text } = Typography;

interface FoodDetailsModalProps {
	isVisible: boolean;
	onClose: () => void;
	DishID: any;
}

const FoodDetailsModal: React.FC<FoodDetailsModalProps> = ({ isVisible, onClose, DishID }) => {
	const [data, setData] = useState<any>();
	const getFoodDetails = async () => {
		try {
			const response = await fetcher(`/api/Dish/GetDetailDish?DishID=${DishID}`, {
				method: 'GET',
			});
			const result = await response.json();
			setData(result?.object || []);
		} catch (error) {
			console.error('Error', error);
		}
	};
	useEffect(() => {
		if (isVisible) {
			getFoodDetails();
		}
	}, [isVisible]);

	const columns = [
		{
			title: 'Nguyên liệu',
			dataIndex: 'ingredientName',
			key: 'ingredientName',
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
					{data?.dishName}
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
						src={data?.imageUrl}
						alt={data?.dishName}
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
						{data?.name}
					</Title>
					<Text className='text-gray-700'>
						Danh mục: <span className='font-medium text-purple-500'>{data?.category}</span>
					</Text>
					<br />
					<Text className='text-gray-700'>
						Tạo bởi: <span className='font-medium text-blue-500'>{data?.createdBy}</span>
					</Text>
					<br />
					<Text className='text-gray-700'>
						Ngày tạo: <span className='font-medium text-green-500'>{data?.createdDate}</span>
					</Text>
					<br />
					<Text className='text-gray-700'>
						Trạng thái:{' '}
						{data?.isActive ? (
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
							{/* {data?.ingredients.map((tag: any) => (
								<Tag
									key={tag.}
									color='cyan'
									className='text-sm font-medium transition-colors duration-300 hover:bg-cyan-600'
								>
									{tag}
								</Tag>
							))} */}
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
						Công thức Nguyên liệu cho <span className='text-red-500'>{data?.dishPrice} VND</span>
					</Title>
					<Table
						dataSource={data?.ingredients}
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
