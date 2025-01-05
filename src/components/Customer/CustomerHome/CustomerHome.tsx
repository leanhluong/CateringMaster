'use client';
import React, { useEffect, useState } from 'react';
import { Table, Form, Row, Col, Input, Spin, Button, message, Modal, DatePicker } from 'antd';
import dayjs from 'dayjs';
import { getCookie } from 'cookies-next';
import fetcher from '@/api/fetcher';
import axiosInstance from '@/api/axiosInstance';
import * as signalR from '@microsoft/signalr';
import { render } from 'sass';
import { ListKey } from '../ListOrder';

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
	const { RangePicker } = DatePicker;
	const [key, setKey] = useState<ListKey[]>([]);
	const [data, setData] = useState<MealShift[]>([]);
	const [contract, setContract] = useState<any>();
	const [startDate, setStartDate] = useState<any>();
	const [endDate, setEndDate] = useState<any>();
	const [contractID, setContractID] = useState<string | undefined>();
	const [isCancel, setIsCancel] = useState(false);
	const [isConfirm, setIsConfirm] = useState(false);
	const customerID = getCookie('customerID')?.toString() ?? '';

	const statusDescription = key.find((k) => k.codeValue === contract?.status)?.description || 'Không xác định';

	const getSystemKey = async () => {
		try {
			const res = await axiosInstance.get<any, any>('Common/GetSystemKey', {
				params: {
					key: 'CONTRACT_STATUS',
				},
			});
			if (!!res?.isError) return;
			setKey(res?.data?.object);
		} finally {
		}
	};

	const getDetailMealShift = async () => {
		try {
			const response = await axiosInstance.get('MealShift/GetDetailMealShift', {
				params: {
					CustomerID: customerID,
				},
			});

			const mealData = response?.data?.object || {};
			const mealShifts = mealData?.mealShift || [];

			setData(mealShifts);
			setContractID(mealData?.contractID);
			setStartDate(mealData?.startDate);
			setEndDate(mealData?.endDate);
			setContract(mealData);
			console.log('sysssss', key);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const handleSubmit = async () => {
		try {
			const formData = await form.validateFields();
			const requestBody = {
				contractID,
				isConfirm: isConfirm,
				...(!isConfirm && { reason: formData.reason }),
			};

			const response = await axiosInstance.post('MealShift/ConfirmMealShift', requestBody);

			getDetailMealShift();

			if (response?.data?.statusCode === 200) {
				message.success(isConfirm ? 'Xác nhận thành công!' : 'Hủy thành công!');
				handleModalCancel();
			}
		} catch (error) {
			console.error('Error submitting data:', error);
		}
	};

	useEffect(() => {
		const fetchData = async () => {
			await getSystemKey();
			await getDetailMealShift();
		};

		fetchData();
		const connection = new signalR.HubConnectionBuilder()
			.withUrl(`${process.env.NEXT_PUBLIC_API_URL}/WebHub`)
			.configureLogging(signalR.LogLevel.Information)
			.build();

		const startConnection = async () => {
			try {
				await connection.start();
			} catch (err) {
				setTimeout(startConnection, 5000);
			}
		};
		connection.on('UpdateMealShift', (userID) => {
			if (getCookie('userID')?.toString() === userID)
				getDetailMealShift();
		});
		startConnection();
		return () => {
			connection.stop().then().catch();
		};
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
			render: (estimatedQuantity: string) => {
				return estimatedQuantity.toLocaleString()
			}
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (price: string) => {
				return price.toLocaleString()
			}
		},
	];

	return (
		<div className='min-h-screen bg-gray-100 p-8'>
			<div className='rounded-lg bg-white p-6 shadow-md'>
				<h2 className='mb-6 text-2xl font-semibold text-blue-600'>Thông tin khách hàng</h2>

				<div>
					<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
						<div style={{ width: '16%' }}>Tên công ty:</div>
						<Input style={{ width: '40%' }} value={contract?.companyName} />
					</div>
					<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
						<div style={{ width: '16%' }}>Mã khách hàng:</div>
						<Input style={{ width: '20%' }} value={contract?.customerCode} />
					</div>
					<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
						<div style={{ width: '16%' }}>Địa chỉ:</div>
						<Input style={{ width: '60%' }} value={contract?.address} />
					</div>
					<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
						<div style={{ width: '16%' }}>Email:</div>
						<Input style={{ width: '20%' }} value={contract?.email} />
					</div>
					<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
						<div style={{ width: '16%' }}>Số điện thoại:</div>
						<Input style={{ width: '20%' }} value={contract?.phone} />
					</div>
					{contract?.contractCode &&
						<>
							<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
								<div style={{ width: '16%' }}>Mã hợp đồng:</div>
								<Input style={{ width: '20%' }} value={contract?.contractCode} />
								<div className="ml-12" style={{ width: '16%' }}>Trạng thái hợp đồng:</div>
								<Input style={{ width: '20%' }} value={statusDescription} />
							</div>
							<div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
								<div style={{ width: '16%' }}>Thời hạn hợp đồng:</div>
								<RangePicker
									value={startDate && endDate ? [dayjs(startDate), dayjs(endDate)] : undefined}
									format={'DD/MM/YYYY'}
									onChange={(dates) => {
										if (dates) {
											setStartDate(dates[0]?.toISOString());
											setEndDate(dates[1]?.toISOString());
										}
									}}
								/>
							</div>
						</>}

				</div>
				{contract?.contractCode &&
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
										Tổng cộng giá tiền ước tính cho 1 ngày:
									</Table.Summary.Cell>
									<Table.Summary.Cell index={1}>
										{data?.reduce((acc, item) => acc + item.price * item.estimatedQuantity, 0).toLocaleString()}{' '}
										VND
									</Table.Summary.Cell>
								</Table.Summary.Row>
							</Table.Summary>
						)}
					/>}
				<Form
					form={form}
					layout='vertical'
					onFinish={handleSubmit}
				>

					{contract?.status === 1 &&
						<div
							className='flex justify-end gap-6'
							style={{ marginTop: 16 }}
						>
							<Button
								type='primary'
								onClick={() => {
									setIsConfirm(true);
									form.submit();
								}}
							>
								Xác nhận thông tin
							</Button>
							<Button
								type='primary'
								danger
								onClick={() => {
									form.resetFields(['reason']);
									setIsCancel(true);
								}}
							>
								Từ chối
							</Button>
							<Modal
								title='Lý do từ chối xác nhận'
								open={isCancel}
								onCancel={() => setIsCancel(false)}
								width={600}
								onOk={() => { setIsConfirm(false); form.submit(); setIsCancel(false); }}>
								<Form.Item
									name='reason'
									label='Lý do hủy'
									rules={[{ required: true, message: 'Vui lòng nhập lý do hủy!', validator: () => (isCancel ? Promise.resolve() : Promise.reject()) }]}
								>
									<Input.TextArea placeholder='Nhập lý do hủy' />
								</Form.Item>
							</Modal>
						</div>}
				</Form>
			</div>
		</div>
	);
};

export default CustomerHome;
