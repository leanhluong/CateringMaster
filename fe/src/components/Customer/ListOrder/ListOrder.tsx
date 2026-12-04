'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Pagination, DatePicker, Card, Tooltip, Input } from 'antd';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import '@/styles/globals.css';
import OrderDetailsModal from '@/app/(customer)/customer/order/components/OrderDetailsModal';
import OrderConfirmComplete from '@/app/(customer)/customer/order/components/OrderConfirmComplete';
import * as signalR from '@microsoft/signalr';
import { CheckCircleFilled, CloseCircleFilled, EyeFilled, InfoCircleFilled } from '@ant-design/icons';
import OrderCancelModal from '@/app/(customer)/customer/order/components/OrderCancelModal';
dayjs.locale('vi');

export interface OrderListForUser {
	orderID: string;
	orderCode: string;
	companyName: string;
	address: string;
	orderDate: string;
	timeOrder: string;
	totalPrice: number;
	status: number;
	mealCateName: string;
	timeBegin: string;
	timeEnd: string;
	isCancel: boolean;
	hcName: string;
	hcPhone: string;
	hcMail: string;
	driverName: string;
	driverPhone: string;
	orderDetail: OrderDetail[];
}

export interface OrderDetail {
	orderID: string;
	menuOrderID: string;
	estimatedQuantity: number;
	actualQuantity: number;
	price: number;
}
export interface ListKey {
	codeValue: number;
	description: string;
	color: string;
}

const ListOrder = () => {
	const [hoveredRow, setHoveredRow] = useState<string | null>(null);
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
	const [orderID, setOrderDetail] = useState<string>();
	const [isCancelOrderModalOpen, setCancelOrderModalOpen] = useState(false);
	const [order, setOrder] = useState<any>();
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [orderStatus, setStatus] = useState<ListKey[]>([]);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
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
	const { RangePicker } = DatePicker;
	const fetchData = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_CUSTOMER}?PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
					&StartDate=${params.StartDate}&EndDate=${params.EndDate}&TextSearch=${params.TextSearch}&status=${params.status}`,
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
	useEffect(() => {
		getSystemKey();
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
	const handleSubmit = (order: any) => {
		setOrder(order);
		setIsConfirmModalOpen(true);
	}
	const handleCancelOrder = (order: any) => {
		setOrder(order);
		setCancelOrderModalOpen(true);
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{
			title: 'Mã đơn hàng',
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
					<span style={{ color: '#888' }}>Địa chỉ</span>
				</span>
			),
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
			title: 'Đầu bếp',
			dataIndex: 'hcName',
			key: 'hcName',
			render: (hcName: string, record: any) => {
				const maxLength = 13;
				return <span>
					<span>{hcName?.length > maxLength ? `${hcName.slice(0, maxLength)}...` : hcName}</span>
					<br></br>
					<span style={{ color: '#888' }}>{record?.hcPhone}</span>
				</span>
			},
		},
		{
			title: 'Tài xế',
			dataIndex: 'driverName',
			key: 'driverName',
			render: (driverName: string, record: any) => {
				const maxLength = 13;
				return <span>
					<span>{driverName?.length > maxLength ? `${driverName.slice(0, maxLength)}...` : driverName}</span>
					<br></br>
					<span style={{ color: '#888' }}>{record?.driverPhone}</span>
				</span>
			},
		},
		{
			title: 'Số lượng suất ăn',
			dataIndex: 'orderDetail',
			key: 'orderDetail',
			render: (orderDetail: any[]) =>
				orderDetail?.map((item, idx) => (
					<div key={idx}>
						<span>{item?.mealName ? item?.mealName : 'Suất ăn'} {item.price?.toLocaleString()}VNĐ</span>
						<br></br>
						<span>Số lượng: {item.estimatedQuantity} suất</span>
						<br></br>
						<span>Số lượng thực tế: {item.actualQuantity ? `${item.actualQuantity} suất` : ''}</span>
						{orderDetail?.length > 1 && idx !== orderDetail?.length - 1 && (
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						)}
					</div>
				)),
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
			width: 96,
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
					{(record?.status === 1 || dayjs(record?.orderDate, 'YYYY/MM/DD') > dayjs().add(1, 'day')) && (
						<div >
							<Tooltip title='Hủy đơn hàng' style={{ height: 100 }}>
								<Button type='link' icon={<CloseCircleFilled style={{ fontSize: '26px', color: 'red' }} />}
									onClick={() => handleCancelOrder(record)}>
								</Button>
							</Tooltip>
						</div>
					)}
				</div>
			},
		},
	];

	return (
		<div className='rounded-lg bg-white p-4 shadow-lg'>
			<h2 className='my-5 text-center text-2xl font-semibold text-primary'>Danh sách đơn hàng</h2>
			{/* <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-3'>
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
			</div> */}
			<div className='flex flex-col gap-4 border-b-2 pb-4'>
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


				</div>
			</div>
			<div className='mb-6 flex flex-wrap gap-4 border-b-2 p-4'>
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
			<Table
				columns={columns}
				dataSource={data?.object?.Order?.map((item: any, index: number) => ({
					...item,
					index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
				}))}
				loading={loading}
				rowKey={(record) => record.orderID}
				pagination={false}
				bordered
				scroll={{ x: 'max-content' }}
				size='middle'
				className='rounded-lg shadow-sm'
				onRow={(record) => ({
					onMouseEnter: () => setHoveredRow(record.orderID),
					onMouseLeave: () => setHoveredRow(null),
				})}
			/>
			<Pagination
				current={params.CurrentPage}
				pageSize={params.PageSize}
				total={data?.object?.Total}
				pageSizeOptions={['10', '15', '20']}
				showSizeChanger
				onChange={(page, pageSize) =>
					setParams((prev) => ({
						...prev,
						CurrentPage: page,
						PageSize: pageSize,
					}))
				}
				style={{ marginTop: '16px' }}
			/>
			<OrderCancelModal
				open={isCancelOrderModalOpen}
				onClose={() => { setCancelOrderModalOpen(false); fetchData(); }}
				order={order}
			/>
			{
				!!isDetailModalOpen &&
				<OrderDetailsModal
					isVisible={isDetailModalOpen}
					onClose={() => setIsDetailModalOpen(false)}
					orderID={orderID}
				/>
			}
			{
				!!isConfirmModalOpen &&
				<OrderConfirmComplete
					open={isConfirmModalOpen}
					onClose={() => { setIsConfirmModalOpen(false); fetchData(); }}
					order={order}
				/>
			}
		</div>
	);
};
export default ListOrder;
