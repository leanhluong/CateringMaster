'use client';
import React, { useEffect, useState } from 'react';
import { Table, Form, DatePicker, Row, Col, Input, Spin, Button, message } from 'antd';
import dayjs from 'dayjs';
import { getCookie } from 'cookies-next';
import fetcher from '@/api/fetcher';
import axiosInstance from '@/api/axiosInstance';

export interface MealCate {
	contractID: string;
	startDate: string;
	endDate: string;
	customerID: string;
	status: number;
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

const CustomerHome = ({ handleModalCancel }: any) => {
	const [form] = Form.useForm();
	const [data, setData] = useState<MealShift[]>([]);
	const [contract, setContract] = useState<any>();
	const [contractID, setContractID] = useState<string | undefined>();
	const [isCancel, setIsCancel] = useState(false);
	const customerID = getCookie('customerID')?.toString() ?? '';

	const getDetailMealShift = async () => {
		try {
			const response = await axiosInstance.get('MealShift/GetDetailMealShift', {
				params: {
					CustomerID: customerID,
				},
			});

			const mealData = response?.data?.object || {};
			const mealShifts = mealData?.mealShift || [];

			form.setFieldsValue({
				startDate: dayjs(mealData?.startDate),
				endDate: dayjs(mealData?.endDate),
			});

			setData(mealShifts);
			setContractID(mealData?.contractID);
			setContract(mealData);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const handleSubmit = async () => {
		try {
			const formData = await form.validateFields();
			const requestBody = {
				contractID,
				isConfirm: !isCancel,
				...(isCancel && { reason: formData.reason }),
			};

			const response = await axiosInstance.post('MealShift/ConfirmMealShift', requestBody);

			if (response?.data?.statusCode === 200) {
				message.success(isCancel ? 'Hủy thành công!' : 'Xác nhận thành công!');
				handleModalCancel();
			}
		} catch (error) {
			console.error('Error submitting data:', error);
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
			title: 'Số lượng',
			dataIndex: 'estimatedQuantity',
			key: 'estimatedQuantity',
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
		},
	];

	return (
		<div className='min-h-screen bg-gray-100 p-8'>
			<div className='rounded-lg bg-white p-6 shadow-md'>
				<h2 className='mb-6 text-2xl font-semibold text-blue-600'>Thông tin ca ăn theo hợp đồng</h2>

				{/* {isLoading ? (
					<div className='flex justify-center'>
						<Spin size='large' />
					</div>
				) : ( */}
				<Form
					form={form}
					layout='vertical'
					onFinish={handleSubmit}
				>
					<div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
						<div style={{ display: 'flex', gap: '8px', flex: '2' }}>
							<Form.Item
								name='startDate'
								style={{ flex: '1' }}
							>
								<DatePicker
									placeholder='Ngày bắt đầu'
									style={{ width: '100%' }}
									format='YYYY-MM-DD'
								/>
							</Form.Item>
							<Form.Item
								name='endDate'
								style={{ flex: '1' }}
							>
								<DatePicker
									placeholder='Ngày kết thúc'
									style={{ width: '100%' }}
									format='YYYY-MM-DD'
								/>
							</Form.Item>
						</div>
					</div>

					<Table
						columns={columns}
						dataSource={data}
						rowKey='mealShiftID'
						pagination={false}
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
										{data?.reduce((acc, item) => acc + item.price * item.estimatedQuantity, 0).toLocaleString()}{' '}
										VND
									</Table.Summary.Cell>
								</Table.Summary.Row>
							</Table.Summary>
						)}
					/>

					{isCancel && (
						<Form.Item
							name='reason'
							label='Lý do hủy'
							rules={[{ required: true, message: 'Vui lòng nhập lý do hủy!' }]}
						>
							<Input.TextArea placeholder='Nhập lý do hủy' />
						</Form.Item>
					)}
					{contract?.status === 1 &&
						<div
							className='flex justify-end gap-6'
							style={{ marginTop: 16 }}
						>
							<Button
								type='primary'
								danger
								onClick={() => {
									getDetailMealShift();
									setIsCancel(true);
									form.submit();
								}}
							>
								Từ chối
							</Button>
							<Button
								type='primary'
								onClick={() => {
									setIsCancel(false);
									getDetailMealShift();
									form.submit();
								}}
							>
								Xác nhận
							</Button>
						</div>}
				</Form>
				{/* ) */}
			</div>
		</div>
	);
};

export default CustomerHome;
