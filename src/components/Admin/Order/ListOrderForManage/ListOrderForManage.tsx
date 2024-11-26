'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Tag, Modal, Pagination, DatePicker, Popconfirm, message } from 'antd';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import OrderDetailModal from '../OrderDetail/OrderDetailManageModal';
import 'dayjs/locale/vi';
dayjs.locale('vi');

export interface ListOrderForManage {
	orderID: string;
	orderDate: string;
	totalPrice: number;
	status: number;
	mealCateName: string;
	timeBegin: string;
	timeEnd: string;
	isCancel: boolean;
	companyName: string;
	customerAddress: string;
	customerEmail: string;
	customerPhoneNumber: string;
	hcName: string;
	hcPhone: string;
	hcMail: string;
	orderDetail: OrderDetail[];
}

export interface OrderDetail {
	menuOrderID: string;
	estimatedQuantity: number;
	price: number;
}

interface StatusOrder {
	StatusId: string;
	Status: string;
}

const statusOptions = [
	{ value: 1, label: 'Chờ xác nhận', color: 'blue' },
	{ value: 2, label: 'Đã xác nhận', color: 'green' },
	{ value: 3, label: 'Đang giao', color: 'orange' },
	{ value: 4, label: 'Đã giao', color: 'blue' },
	{ value: 5, label: 'Đã nhận hàng', color: 'blue' },
];

const ListOrderForManager = () => {
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderDetail, setOrderDetail] = useState<ListOrderForManage | undefined>();
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 5,
		CurrentPage: 1,
		StartDate: '',
		EndDate: '',
		status: '0',
	});

	const fetchData = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_MANAGER}?TextSearch=${params.TextSearch}&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
				&StartDate=${params.StartDate}&EndDate=${params.EndDate}&status=${params.status}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result);
		} catch (error) {
			console.error('Error', error);
		} finally {
			setLoading(false);
		}
	};
	const handleChageStatus = async (orderId: string, status: number) => {
		try {
			const response = await fetcher(
				`/api/Order/ChangeStatus`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ OrdertID : orderId , status }),
				},
				false,
			);
			if (response.ok) {
				const result = await response.json();
				fetchData();
				message.success('Cập nhật trạng thái thành công');
			} else {
				message.error('Cập nhật trạng thái thất bại');
			}
		} catch (error) {}
	};
	const statusChange = async (orderId: string) => {
		try {
		  const response = await fetcher(
			`/api/Order/ConfirmCooking`, 
			{
			  method: 'POST',
			  headers: { 'Content-Type': 'application/json' },
			  body: JSON.stringify({ OrdertID: orderId }), 
			},
			false
		  );
		  if (response.ok) {
			const result = await response.json();
			fetchData();
		  } else {
		  }
		} catch (error) {
		}
	  };
	  

	useEffect(() => {
		fetchData();
	}, [params]);

	const handleShowDetails = (order: any) => {
		setOrderDetail(order);
		setIsDetailModalOpen(true);
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: 'Tên Công Ty', dataIndex: 'companyName', key: 'companyName' },
		// { title: 'Represent', dataIndex: 'nameRepresent', key: 'nameRepresent' },
		// { title: 'HeadChef', dataIndex: 'nameHeadChef', key: 'nameHeadChef' },
		// { title: 'Driver', dataIndex: 'nameDriver', key: 'nameDriver' },
		{
			title: 'Ca ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
			width: 200,
			render: (mealCateName: string, record: any) => (
				<>
					{mealCateName}
					<span style={{ fontStyle: 'italic', color: '#888' }}>{` (${record.timeBegin} - ${record.timeEnd})`}</span>
				</>
			),
		},
		{
			title: ' Ngày',
			dataIndex: 'orderDate',
			key: 'orderDate',
			render: (orderDate: string) => {
				const formattedDate = dayjs(orderDate).format('dddd, DD/MM/YYYY');
				return <span>{formattedDate}</span>;
			},
		},
		{
			title: 'Số lượng suất ăn',
			dataIndex: 'orderDetail',
			key: 'orderDetail',
			render: (orderDetail: any[]) =>
				orderDetail?.map((item, idx) => (
					<div key={idx}>
						xuất ăn: {item.price.toLocaleString()}đ - Số lượng: {item.estimatedQuantity} {`(xuất)`}
					</div>
				)),
		},
		// {
		// 	title: 'Tổng giá tiền',
		// 	dataIndex: 'totalPrice',
		// 	key: 'totalPrice',
		// 	render: (totalPrice: any) => `${totalPrice} đ`,
		// },
		{
			title: 'Trạng Thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: number, record: any) => (
				<Select
					value={status}
					onChange={(value: number) => handleChageStatus(record.orderID, value)} 
					style={{ width: '100%' }}
					options={statusOptions.map((option) => ({
						value: option.value,
						label: (
							<div
								key={option.value}
								style={{ color: option.color }}
							>
								{option.label}
							</div>
						),
					}))}
				/>
			),
		},
		{
			title: 'Detail',
			key: 'detail',
			render: (text: string, record: ListOrderForManage) => (
				<Button
					type='link'
					onClick={() => handleShowDetails(record)}
				>
					Detail
				</Button>
			),
		},
		{
			title: '',
			dataIndex: 'status',
			key: 'status',
			render: (status: number, record: ListOrderForManage) => {
				if (status === 1)
					return (
						<Button
							type='primary'
							onClick={() => statusChange(record.orderID)}
						>
							Admin
						</Button>
					);
			},
		},
		{
			title: '',
			dataIndex: 'status',
			key: 'status',
			render: (status: number) => {
				if (status === 2) return <Button type='primary'>Headchef</Button>;
			},
		},
		{
			title: '',
			dataIndex: 'status',
			key: 'status',
			render: (status: number) => {
				if (status === 3) return <Button type='primary'>Drive</Button>;
			},
		},
		{
			title: '',
			dataIndex: 'status',
			key: 'status',
			render: (status: number) => {
				if (status === 4) return <Button type='primary'>Customer</Button>;
			},
		},
	];

	return (
		<>
			<div className='z-0 flex min-h-screen flex-col p-4'>
				<h2 className='my-5 text-center text-3xl font-semibold text-primary'>Order List</h2>
				<div className='mb-6 flex flex-wrap items-center gap-4 border-b-2 p-4'>
					<div className='flex items-center gap-2'>
						<label className='font-medium text-gray-600'>Từ ngày:</label>
						<DatePicker
							onChange={(date) =>
								setParams((prev) => ({
									...prev,
									StartDate: date ? dayjs(date).format('YYYY-MM-DD') : '',
								}))
							}
							value={params.StartDate ? dayjs(params.StartDate) : null}
							format='DD/MM/YYYY'
							className='w-40'
						/>
						<label className='font-medium text-gray-600'>Đến ngày:</label>
						<DatePicker
							disabledDate={(current) =>
								current && params.StartDate ? current.isBefore(dayjs(params.StartDate), 'day') : false
							}
							onChange={(date) =>
								setParams((prev) => ({
									...prev,
									EndDate: date ? dayjs(date).format('YYYY-MM-DD') : '',
								}))
							}
							value={params.EndDate ? dayjs(params.EndDate) : null}
							format='DD/MM/YYYY'
							className='w-40'
						/>
					</div>
					<div className='ml-auto flex items-center gap-2'>
						<Input.Search
							placeholder='Tìm kiếm đơn hàng'
							enterButton
							onChange={(value) =>
								setParams((prev) => ({
									...prev,
									TextSearch: value.target.value,
								}))
							}
							className='w-72'
						/>
					</div>
					<div className='flex items-center gap-2'>
						<label className='font-medium text-gray-600'>Trạng thái:</label>
						<Select
							style={{ width: 150 }}
							value={params.status}
							onChange={(value) =>
								setParams((prev) => ({
									...prev,
									status: value,
								}))
							}
							options={[
								{ value: '0', label: 'Tất cả' },
								{ value: '1', label: 'Chờ xác nhận' },
								{ value: '2', label: 'Đã xác nhận' },
								{ value: '3', label: 'Đang giao' },
								{ value: '4', label: 'Đã giao' },
								{ value: '5', label: 'Đã nhận hàng' },
							]}
							className='w-40'
						/>
					</div>
				</div>
				<div className='flex-1'>
					<Table<any>
						columns={columns}
						dataSource={data?.object?.Order.map((item: any, index: number) => {
							return {
								...item,
								index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
							};
						})}
						loading={loading}
						rowKey='id'
						pagination={false}
						size='small'
					/>
				</div>
				<div className='flex flex-grow justify-center'>
					<Pagination
						current={params.CurrentPage}
						pageSize={params.PageSize}
						total={data?.object?.Total}
						pageSizeOptions={['5', '10', '15', '20']}
						showSizeChanger
						onChange={(page, pageSize) =>
							setParams((prev) => ({
								...prev,
								CurrentPage: page,
								PageSize: pageSize,
							}))
						}
						style={{ marginTop: '16px', alignSelf: 'center' }}
					/>
				</div>
			</div>

			<OrderDetailModal
				isModalVisible={isDetailModalOpen}
				handleModalCancel={() => setIsDetailModalOpen(false)}
				orderDetails={orderDetail}
			/>
		</>
	);
};
export default ListOrderForManager;
