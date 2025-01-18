'use client';
import fetcher from '@/api/fetcher';
import { Table, Button, Input, DatePicker, Space, Typography, Modal } from 'antd';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';

const { Title } = Typography;

const DishIngredientModal = ({ isVisible, onClose, IngredientId, IngredientDate, IngredientName }: any) => {
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);

	const GetList_DishIngredient = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`/api/Ingredient/GetList_DishIngredient?IngredientID=${IngredientId}&Date=${IngredientDate}`,
				{ method: 'GET' },
			);
			const result = await response.json();
			setData(result?.object?.ListDish || []);
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (isVisible) {
			GetList_DishIngredient();
		}
	}, [isVisible]);

	const columns = [
		{
			title: 'Món ăn',
			dataIndex: 'dishName',
			key: 'dishName',
		},
		{
			title: 'Khách hàng',
			dataIndex: 'customers',
			key: 'customers',
			//width : '200px',
			render: (customers: any) => (
				<ul className='pl-4'>
					{customers.map((customer: any) => (
						<li
							className='border-b-2'
							key={customer.companyName}
						>
							{customer.companyName}
						</li>
					))}
				</ul>
			),
		},
		{
			title: 'Suất ăn',
			dataIndex: 'customers',
			width: '200px',
			key: 'mealShif',
			render: (customers: any) => (
				<ul className='pl-4'>
					{customers.map((customer: any) => (
						<li
							className='border-b-2'
							key={customer.mealShif}
						>
							{customer.mealShif}
						</li>
					))}
				</ul>
			),
		},
		{
			title: 'Định lượng (1 suất)',
			dataIndex: 'customers',
			key: 'quantitative',
			render: (customers: any) => (
				<ul className='pl-4'>
					{customers.map((customer: any) => (
						<li
							className='border-b-2'
							key={customer.quantitative}
						>
							{customer.quantitative ? parseFloat(customer.quantitative).toFixed(2) : '0'}g
						</li>
					))}
				</ul>
			),
		},
		{
			title: 'Khối lượng',
			dataIndex: 'customers',
			key: 'quantity',
			render: (customers: any) => (
				<ul className='pl-4'>
					{customers.map((customer: any) => (
						<li
							className='border-b-2'
							key={customer.quantity}
						>
							{customer.quantity ? parseFloat(customer.quantity).toFixed(2) : '0'}kg
						</li>
					))}
				</ul>
			),
		},
		{
			title: 'Tổng khối lượng',
			dataIndex: 'quantitySynthetic',
			key: 'quantitySynthetic',
			render: (quantitySynthetic: any) => (
				<>{quantitySynthetic ? parseFloat(quantitySynthetic).toFixed(2) : '0'}kg</>
			)
		},
	];

	return (
		<Modal
			title='Chi tiết Nguyên Liệu'
			open={isVisible}
			onCancel={onClose}
			width={1000}
			footer={null}
		>
			{' '}
			<div className='mb-6 flex items-center justify-between'>
				<Button
					onClick={onClose}
					className='rounded-md'
				>
					Quay lại
				</Button>
				<Title level={3}>{IngredientName}</Title>
				<DatePicker
					value={IngredientDate ? dayjs(IngredientDate) : null}
					className='rounded-md'
				/>
			</div>
			<Table
				dataSource={data}
				columns={columns}
				rowKey='dishID'
				loading={loading}
				pagination={false}
				className='overflow-hidden rounded-md'
			/>
		</Modal>
	);
};

export default DishIngredientModal;
