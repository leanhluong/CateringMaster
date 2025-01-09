'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Tag, Pagination, DatePicker, Card, Flex, Tooltip } from 'antd';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import OrderDetailsModal from '@/app/(customer)/customer/order/components/OrderDetailsModal';
import { getCookie } from 'cookies-next';
import { ListKey } from '@/components/Customer/ListOrder';
import axiosInstance from '@/api/axiosInstance';
import * as signalR from '@microsoft/signalr';
import '@/styles/globals.css';
import { CheckCircleFilled, ClockCircleFilled, InfoCircleFilled } from '@ant-design/icons';
dayjs.locale('vi');

// export interface ListOrderForManage {
// 	orderID: string;
// 	orderDate: string;
// 	totalPrice: number;
// 	status: number;
// 	mealCateName: string;
// 	timeBegin: string;
// 	timeEnd: string;
// 	isCancel: boolean;
// 	companyName: string;
// 	customerAddress: string;
// 	customerEmail: string;
// 	customerPhoneNumber: string;
// 	hcName: string;
// 	hcPhone: string;
// 	hcMail: string;
// 	orderDetail: OrderDetail[];
// }

export interface OrderDetail {
	orderID: string;
	mealName: string;
	isDraft: boolean;
	estimatedQuantity: number;
	actualQuantity: number;
	price: number;
	listDish: string[];
}


const ListOrderForHeadchef = () => {
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderID, setOrderDetail] = useState<string>();
	const [orderStatus, setStatus] = useState<ListKey[]>([]);
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const { RangePicker } = DatePicker;
	const [listCustomers, setListCustomers] = useState<any>([]);
	const [listDrivers, setListDrivers] = useState<any>([]);
	const headchefID = getCookie('userID')?.toString() ?? '';

	const [params, setParams] = useState({
		CustomerID: '',
		TextSearch: '',
		PageSize: 5,
		CurrentPage: 1,
		StartDate: '',
		EndDate: '',
		status: '0',
	});

	const getSystemKey = async () => {
		try {
			const res = await axiosInstance.get<any, any>('Common/GetSystemKey', {
				params: {
					key: 'ORDER_STATUS',
				},
			});
			if (!!res?.isError) return;
			setStatus(res?.data?.object);
		} finally {
			setLoading(false);
		}
	};

	const fetchData = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_HEADCHEF}?CustomerID=${params.CustomerID}
				&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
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
		} catch (error) { }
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
	useEffect(() => {
		getSystemKey();
		fetchData();
		fetchListCustomer();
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
		connection.on('UpdateListOrder', (userID) => {
			fetchData();
		});
		startConnection();
		return () => {
			connection.stop().then().catch();
		};

	}, [params]);

	const handleShowDetails = (order: any) => {
		setOrderDetail(order.orderID);
		setIsDetailModalOpen(true);
	};

	const resetFilters = () => {
		setParams({
			...params,
			CustomerID: '',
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
		{
			title: 'Mã đơn hàng',
			// width: '100px',
			dataIndex: 'orderCode',
			key: 'orderCode',
			render: (orderCode: string) => {
				return <span>{orderCode}</span>;
			},
		},
		{
			title: (
				<span>
					Tên khách hàng
					<br />
					<span style={{ color: '#888' }}>Mã đơn hàng</span>
				</span>
			),
			// width: '260px',
			dataIndex: 'companyName',
			key: 'companyName',
			render: (companyName: string, record: any) => {
				const maxLength = 30;
				return <Tooltip title={(<><div>{companyName}</div><div>{record?.address}</div></>)} placement="right">
					<span>{companyName.length > maxLength ? `${companyName.slice(0, maxLength)}...` : companyName}</span>
					<br></br>
					<span style={{ color: '#888' }}>{record?.address?.length > maxLength ? `${record?.address.slice(0, maxLength)}...` : record?.address}</span>
				</Tooltip>
			},
		},
		{
			title: (
				<span>
					Ngày giao
					<br />
					<span style={{ color: '#888' }}>Ca ăn</span>
				</span>
			),

			dataIndex: 'orderDate',
			key: 'orderDate',
			render: (orderDate: string, record: any) => {
				const maxLength = 30;
				const formattedDate = dayjs(orderDate).format('DD/MM/YYYY');
				return <span>
					<span>{formattedDate}</span>
					<br></br>
					<span style={{ color: '#888' }}>
						{record?.timeOrder ? dayjs(record?.timeOrder, "HH:mm:ss").format('HH[h]mm') :
							`${dayjs(record?.timeBegin, "HH:mm:ss").format('HH[h]mm')}-${dayjs(record?.timeEnd, "HH:mm:ss").format('HH[h]mm')}`}
					</span>
				</span>
			},
		},
		{
			title: 'Suất ăn',
			dataIndex: 'orderDetail',
			key: 'orderDetail',
			render: (orderDetail: any[], record: any) =>
				<Flex vertical >
					{orderDetail?.map((item, idx) => (
						<div key={idx}>
							<Flex justify={'space-evenly'} align={'center'}>
								<div>
									<span>{item?.mealName ? item?.mealName : 'Suất ăn'}</span>
									<br></br>
									<span style={{ color: '#888' }}>
										{item.price.toLocaleString()} VNĐ
									</span>
								</div>
								<div>
									{item.estimatedQuantity} {` suất`}
								</div>

							</Flex>
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						</div>
					))}
				</Flex>
		},
		{
			title: 'Menu',
			dataIndex: 'orderDetail',
			key: 'orderDetail',
			render: (orderDetail: any[], record: any) =>
				<div>
					{orderDetail?.map((item: OrderDetail) => (
						<ul key={item.orderID}>
							{item.listDish.map((dish, idx) => (
								<div key={idx}>{dish}</div>
							))}
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						</ul>
					))}
				</div>
		},
		{
			title: 'Trạng Thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: number, record: any) => {
				const statusDescription = orderStatus.find((k) => k.codeValue === status)?.description || 'Không xác định';
				const color = orderStatus.find((k) => k.codeValue === status)?.color || 'gray'
				return <Tag color={color}>{statusDescription}</Tag>
			},
		},
		{
			title: '',
			dataIndex: 'status',
			key: 'status',
			render: (_: number, record: any) => {
				return <div className='flex'>
					<div className='mr-2'>
						<Tooltip title='Chi tiết đơn hàng' style={{ height: 100 }}>
							<Button type='link' icon={<InfoCircleFilled style={{ fontSize: '26px' }} />}
								onClick={() => handleShowDetails(record)}>
							</Button>
						</Tooltip>
					</div>
					{record.status === 3 && dayjs(record?.orderDate) <= dayjs() && (
						<div>
							<Tooltip title='Đang chuẩn bị' style={{ height: 100 }}>
								<Button type='link' icon={<ClockCircleFilled style={{ fontSize: '26px', color: '#ff7f27' }} />}
									onClick={() => statusChange(record.orderID)}>
								</Button>
							</Tooltip>
						</div>
					)} 
					{record.status === 4 && dayjs(record?.orderDate) <= dayjs() && (
						<div>
							<Tooltip title='Sẵn sàng giao' style={{ height: 100 }}>
								<Button type='link' icon={<CheckCircleFilled style={{ fontSize: '26px', color: '#00FF00' }} />}
									onClick={() => statusChange(record.orderID)}>
								</Button>
							</Tooltip>
						</div>
					)}
				</div>
			},
		},
	];

	return (
		<>
			<div className='z-0 flex min-h-screen flex-col p-4'>
				<h2 className='my-5 text-center text-2xl font-semibold text-primary'>Danh sách đơn hàng</h2>
				<div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-3'>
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
				<div className='mb-2 flex flex-col gap-4 border-b-2 pb-4'>
					<div className='flex items-center justify-between gap-4 pr-20'>
						<Space>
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
							className='w-72'
						/>
					</div>
				</div>
				<div className='mb-6 flex flex-wrap items-center gap-4 border-b-2 p-4'>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Công ty'
						className='w-64'
						options={listCustomers.map((listCustomers: any) => ({
							label: listCustomers.companyName,
							value: listCustomers.customerId,
						}))}
						onChange={(value) => setParams({ ...params, CustomerID: value })}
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
							className='w-72'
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
				<OrderDetailsModal
					isVisible={isDetailModalOpen}
					onClose={() => setIsDetailModalOpen(false)}
					orderID={orderID}
				/>
			</div>
		</>
	);
};
export default ListOrderForHeadchef;
