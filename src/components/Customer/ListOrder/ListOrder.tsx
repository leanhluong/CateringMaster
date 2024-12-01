'use client';
import React, { useEffect, useState } from 'react';
import {
	Table,
	Input,
	Button,
	Space,
	Select,
	Form,
	Tag,
	Modal,
	Pagination,
	Divider,
	DatePicker,
	Popconfirm,
} from 'antd';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import OrderDetailModal from '../OrderDetail/OrderDetailModal';
dayjs.locale('vi');

export interface OrderForCustomer {
	orderID: string
	orderDate: string
	totalPrice: number
	status: number
	mealCateName: string
	timeBegin: string
	timeEnd: string
	isCancel: boolean
	orderDetail: OrderDetail[]
  }
  
  export interface OrderDetail {
	menuOrderID: string
	estimatedQuantity: number
	price: number
  }

const ListOrder = () => {
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderDetail, setOrderDetail] = useState<OrderForCustomer | undefined>(); // State cho chi tiết đơn hàng
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [params, setParams] = useState({
		PageSize: 10,
		CurrentPage: 1,
		StartDate: '',
		EndDate: '',
		status: '0',
	});

	const fetchData = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_CUSTOMER}?PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
					&StartDate=${params.StartDate}&EndDate=${params.EndDate}&status=${params.status}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result);
			console.log(result);
		} catch (error) {
			console.error('Error', error);
		} finally {
			setLoading(false);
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
		//{ title: 'Tên Công Ty', dataIndex: 'companyName', key: 'companyName' },
		// { title: 'Represent', dataIndex: 'nameRepresent', key: 'nameRepresent' },
		// { title: 'HeadChef', dataIndex: 'nameHeadChef', key: 'nameHeadChef' },
		// { title: 'Driver', dataIndex: 'nameDriver', key: 'nameDriver' },
		{
			title: 'Ca ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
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
			render: (status: number) => {
				let color = '';
				let text = '';
				switch (status) {
					case 1:
						color = 'blue';
						text = 'Chờ xác nhận';
						break;
					case 2:
						color = 'green';
						text = 'Đã xác nhận';
						break;
					case 3:
						color = 'orange';
						text = 'Đang giao';
						break;
					case 4:
						color = 'blue';
						text = 'Đã giao';
						break;
					case 5:
						color = 'blue';
						text = 'Đã nhận hàng';
						break;
					default:
						color = 'gray';
						text = 'Không xác định';
				}
				return <Tag color={color}>{text}</Tag>;
			},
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
			key: 'receivedButton',
			render: (status: number) => {
				if (status === 5) return <Button type='primary'>Xác nhận</Button>;
			},
		},
	];

	return (
		<>
			<div className='p-4'>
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

				<Table
					columns={columns}
					dataSource={data?.object?.Order?.map((item: any, index: number) => {
						return {
							...item,
							index: (index + 1) + (params.CurrentPage - 1) * params.PageSize
						}
					})}
					loading={loading}
					rowKey={data?.object?.Order?.orderDate}
					pagination={false}
					size='small'
				/>
				<Pagination
					current={params.CurrentPage}
					pageSize={params.PageSize}
					total={data?.object?.Total}
					onChange={(page) =>
						setParams((pre) => ({
							...pre,
							CurrentPage: page,
						}))
					}
					style={{ marginTop: '16px' }}
				/>
			</div>
			<OrderDetailModal
				isModalVisible={isDetailModalOpen}
				handleModalCancel={() => setIsDetailModalOpen(false)}
				orderDetails={orderDetail}
			/>
		</>
	);
};
export default ListOrder;
