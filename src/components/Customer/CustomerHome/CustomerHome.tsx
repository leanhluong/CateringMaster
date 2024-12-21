'use client';
import React, { useEffect, useState } from 'react';
import { Table, Form, DatePicker, Row, Col, Input, Spin } from 'antd';
import dayjs from 'dayjs';
import { getCookie } from 'cookies-next';
import fetcher from '@/api/fetcher';

export interface MealCate {
	contractID: string;
	startDate: string;
	endDate: string;
	customerID: string;
	notes: any;
	contractCode: string;
	mealShift: MealShift[];
}

export interface MealShift {
	mealShiftID: string;
	mealCateID: number;
	menuGroupID: number;
	mealCateName: string;
	estimatedQuantity: number;
	price: number;
	notes: any;
	menuCateList: string[];
}

const CustomerHome = () => {
	const [form] = Form.useForm();
	const [data, setData] = useState<MealCate | null>(null);
	const [mealShifts, setMealShifts] = useState<MealShift[]>([]);
	const customerID = getCookie('customerID')?.toString() ?? '';
	const [isLoading, setLoading] = useState(true);

	const { RangePicker } = DatePicker;

	const getDetailMealShift = async () => {
		try {
			setLoading(true);
			const response = await fetcher(`/api/MealShift/GetMealShiftForHeadChef?CustomerID=${customerID}`, {
				method: 'GET',
			});
			const result = await response.json();
			setData(result?.object || null);
			setMealShifts(result?.object?.mealShift || []);
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		getDetailMealShift();
	}, []);

	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
		},
		{
			title: 'Số lượng ước tính',
			dataIndex: 'estimatedQuantity',
			key: 'estimatedQuantity',
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (price: number) => `${price.toLocaleString()} VND`,
		},
		{
			title: 'Loại Menu',
			dataIndex: 'menuCateList',
			key: 'menuCateList',
			render: (menuCateList: string[]) => (
				<ul className='list-disc pl-6'>
					{menuCateList?.map((item, index) => (
						<li
							key={index}
							className='text-sm'
						>
							{item}
						</li>
					))}
				</ul>
			),
		},
	];

	return (
		<div className='min-h-screen bg-gray-100 p-8'>
			<div className='rounded-lg bg-white p-6 shadow-md'>
				<h2 className='mb-6 text-2xl font-semibold text-blue-600'>Thông tin ca ăn theo hợp đồng</h2>

				{isLoading ? (
					<div className='flex justify-center'>
						<Spin size='large' />
					</div>
				) : (
					<Form
						form={form}
						layout='vertical'
					>
						<Row
							gutter={16}
							className='mb-6'
						>
							<Col span={12}>
								<Form.Item
									label='Mã hợp đồng'
									className='mb-4'
								>
									<Input
										value={data?.contractCode || ''}
										readOnly
										className='rounded-lg bg-gray-200 p-3 text-lg'
									/>
								</Form.Item>
							</Col>
							<Col span={12}>
								<Form.Item label='Ngày bắt đầu và kết thúc'>
									<RangePicker
										value={[dayjs(data?.startDate), dayjs(data?.endDate)]}
										format='DD-MM-YYYY'
										readOnly
										className='w-full rounded-lg bg-gray-200 p-2'
									/>
								</Form.Item>
							</Col>
						</Row>

						<Table
							columns={columns}
							dataSource={mealShifts}
							rowKey='mealShiftID'
							pagination={{ pageSize: 5 }}
							bordered
							className='rounded-lg shadow-md'
							scroll={{ x: 'max-content' }}
							summary={(pageData) => (
								<Table.Summary fixed>
									<Table.Summary.Row>
										<Table.Summary.Cell
											index={0}
											colSpan={2}
										>
											Tổng cộng giá tiền ước tính: 
										</Table.Summary.Cell>
										<Table.Summary.Cell index={1}>
											{mealShifts.reduce((acc, item) => acc + item.price * item.estimatedQuantity, 0).toLocaleString()}{' '}
											VND
										</Table.Summary.Cell>
									</Table.Summary.Row>
								</Table.Summary>
							)}
						/>
					</Form>
				)}
			</div>
		</div>
	);
};

export default CustomerHome;
