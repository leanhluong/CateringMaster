'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Tag, Pagination, DatePicker, Card } from 'antd';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import OrderDetailsModal from '@/app/(customer)/customer/order/components/OrderDetailsModal';
import { getCookie } from 'cookies-next';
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

const ListOrderForDrive = () => {
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderDetail, setOrderDetail] = useState<ListOrderForManage | undefined>();
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const { RangePicker } = DatePicker;
	const [listCustomers, setListCustomers] = useState<any>([]);
	const [headChefs, setListHeadChefs] = useState<any>([]);
	const driveID = getCookie('userID')?.toString() ?? '';

	const [params, setParams] = useState({
		CustomerID: '',
		HeadchefID: '',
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
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_MANAGER}?CustomerID=${params.CustomerID}&HeadChefID=${params.HeadchefID}
				&DriverID=${driveID}&TextSearch=${params.TextSearch}&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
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

	const statusChange = async (orderID: string) => {
		try {
			const response = await fetcher(
				`/api/Order/ConfirmDelivered?orderID=${orderID}`,
				{
					method: 'POST',
				},
				false,
			);
			if (response.ok) {
				const result = await response.json();
				fetchData();
			} else {
			}
		} catch (error) {}
	};

	const fetchListCustomer = async () => {
		try {
			const response = await fetcher(`/api/Customer/ListCustomer?IsActive=true&CurrentPage=1&PageSize=30`, {
				method: 'GET',
			});
			const result = await response.json();
			if (result.status === 0) {
				setListCustomers(result?.object?.customers);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	const fetchListDrive = async () => {
		try {
			const response = await fetcher('/api/User/GetListHeadChef', { method: 'GET' });
			const result = await response.json();
			if (result.status === 0) {
				setListHeadChefs(result?.object);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	useEffect(() => {
		fetchData();
		fetchListCustomer();
		fetchListDrive();
	}, [params, driveID]);

	const handleShowDetails = (order: any) => {
		setOrderDetail(order);
		setIsDetailModalOpen(true);
	};

	const resetFilters = () => {
		setParams({
			...params,
			CustomerID: '',
			HeadchefID: '',
			TextSearch: '',
			PageSize: 5,
			CurrentPage: 1,
			StartDate: '',
			EndDate: '',
			status: '0',
		});
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: 'Tên Công Ty', dataIndex: 'companyName', key: 'companyName' },
		{ title: 'Địa chỉ', dataIndex: 'customerAddress', key: 'customerAddress' },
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
		// {
		// 	title: 'Số lượng suất ăn',
		// 	dataIndex: 'orderDetail',
		// 	key: 'orderDetail',
		// 	render: (orderDetail: any[]) =>
		// 		orderDetail?.map((item, idx) => (
		// 			<div key={idx}>
		// 				xuất ăn: {item.price.toLocaleString()}đ - Số lượng: {item.estimatedQuantity} {`(xuất)`}
		// 			</div>
		// 		)),
		// },
		{
			title: 'Trạng Thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: number) => {
				let color = '';
				let text = '';
				switch (status) {
					case 1:
						color = 'blue';
						text = 'Mới tạo';
						break;
					case 2:
						color = 'green';
						text = 'Bị huỷ';
						break;
					case 3:
						color = 'orange';
						text = 'Đã xác nhận';
						break;
					case 4:
						color = 'blue';
						text = 'Đang nấu';
						break;
					case 5:
						color = 'blue';
						text = 'Đang giao';
						break;
					case 6:
						color = 'blue';
						text = 'Đã giao';
						break;
					case 7:
						color = 'blue';
						text = 'Hoàn Thành';
						break;
					case 8:
						color = 'blue';
						text = 'Khách hàng đã nhận hàng';
						break;
					default:
						color = 'gray';
						text = 'Không xác định';
				}
				return <Tag color={color}>{text}</Tag>;
			},
		},
		{
			title: 'Đầu bếp',
			dataIndex: 'hcName',
			key: 'hcName',
		},
		{
			title: 'Detail',
			key: 'detail',
			render: (text: string, record: any) => (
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
				if (status === 2)
					return (
						<Button
							type='primary'
							onClick={() => statusChange(record.orderID)}
						>
							{status === 2 && 'Bắt Đầu Nấu'}
						</Button>
					);
			},
		},
	];

	return (
		<>
			<div className='z-0 flex min-h-screen flex-col p-4'>
				<h2 className='my-5 text-center text-2xl font-semibold text-primary'>Danh sách đơn hàng</h2>

				<div className='mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					<Card className='shadow-lg'>
						<div className='flex items-center gap-4'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100'>
								<i className='text-2xl text-yellow-500'>&#x1F6CD;</i>
							</div>
							<div>
								<p className='text-xl font-semibold'>{data?.object?.Total}</p>
								<p className='text-gray-500'>Orders</p>
							</div>
						</div>
					</Card>
					<Card className='shadow-lg'>
						<div className='flex items-center gap-4'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100'>
								<i className='text-2xl text-blue-500'>&#x1F4E6;</i>
							</div>
							<div>
								<p className='text-xl font-semibold'>56</p>
								<p className='text-gray-500'>Total Pending</p>
							</div>
						</div>
					</Card>
					<Card className='shadow-lg'>
						<div className='flex items-center gap-4'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100'>
								<i className='text-2xl text-green-500'>&#x1F69A;</i>
							</div>
							<div>
								<p className='text-xl font-semibold'>26</p>
								<p className='text-gray-500'>Total Dispatch</p>
							</div>
						</div>
					</Card>
				</div>

				<div className='mb-4 flex flex-col gap-4 border-b-2 pb-4 md:flex-row'>
					<Space wrap>
						{[
							{ label: 'Tất cả', value: '0' },
							{ label: 'Chờ xác nhận', value: '1' },
							{ label: 'Đã xác nhận', value: '3' },
							{ label: 'Đang chuẩn bị', value: '4' },
							{ label: 'Chờ giao', value: '5' },
							{ label: 'Đang giao', value: '6' },
							{ label: 'Đã giao', value: '7' },
							{ label: 'Đã nhận hàng', value: '8' },
						].map((status) => (
							<Button
								key={status.value}
								type={params.status === status.value ? 'primary' : 'default'}
								onClick={() =>
									setParams((prev) => ({
										...prev,
										status: status.value,
									}))
								}
							>
								{status.label}
							</Button>
						))}
					</Space>
					<RangePicker
						onChange={(dates) => {
							if (dates) {
								const [start, end] = dates;
								setParams((prev) => ({
									...prev,
									StartDate: start ? dayjs(start).format('YYYY-MM-DD') : '',
									EndDate: end ? dayjs(end).format('YYYY-MM-DD') : '',
								}));
							} else {
								setParams((prev) => ({
									...prev,
									StartDate: '',
									EndDate: '',
								}));
							}
						}}
						value={[params.StartDate ? dayjs(params.StartDate) : null, params.EndDate ? dayjs(params.EndDate) : null]}
						format='DD/MM/YYYY'
						className='w-full md:w-72'
					/>
				</div>

				<div className='mb-6 flex flex-col gap-4 lg:flex-row'>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Công ty'
						className='w-full lg:w-64'
						options={listCustomers.map((listCustomers: any) => ({
							label: listCustomers.companyName,
							value: listCustomers.customerId,
						}))}
						onChange={(value) => setParams({ ...params, CustomerID: value })}
					/>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Đầu Bếp'
						className='w-full lg:w-64'
						options={headChefs.map((headChefs: any) => ({
							label: headChefs.fullName,
							value: headChefs.userID,
						}))}
						onChange={(value) => setParams({ ...params, HeadchefID: value })}
					/>
					<Button
						onClick={resetFilters}
						type='default'
						className='rounded-md'
					>
						Đặt lại
					</Button>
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
							className='w-full lg:w-72'
						/>
					</div>
				</div>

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
				<OrderDetailsModal
					isVisible={isDetailModalOpen}
					onClose={() => setIsDetailModalOpen(false)}
					orderDetailss={orderDetail}
				/>
			</div>
		</>
	);
};
export default ListOrderForDrive;
