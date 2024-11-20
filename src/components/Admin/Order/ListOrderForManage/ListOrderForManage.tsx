'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Tag, Modal, Pagination, DatePicker, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import EditOrderModal from '../EditOrder/EditOrderManageModal';
import OrderDetailModal from '../OrderDetail/OrderDetailManageModal';
export interface OrderForManeger {
	orderID: string
	companyName: string
	address: string
	nameRepresent: string
	nameHeadChef: string
	nameDriver: string
	totalPrice: number
	status: number
	orderDate: string
	orderDetail: OrderDetail[]
}

export interface OrderDetail {
	id: string
	name: string
	quantity: string
	price: string
}


const ListOrderForManager = () => {
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [orderInEdit, setOrderInEdit] = useState<OrderForManeger | undefined>();
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderDetail, setOrderDetail] = useState<OrderForManeger | undefined>(); // State cho chi tiết đơn hàng
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
		StartDate: "",
		EndDate: "",
		status: '0',
	})

	const fetchCustomers = async () => {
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
	useEffect(() => {
		fetchCustomers();
	}, [params]);

	console.log('12', data)

	const handleEditOrder = (order: any) => {
		setOrderInEdit(order);
		setIsEditModalOpen(true);
	};

	const handleModalCancel = () => {
		setIsEditModalOpen(false);
	};

	const handleShowDetails = (order: any) => {
		setOrderDetail(order); // Đặt chi tiết đơn hàng vào state
		setIsDetailModalOpen(true);
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: 'CompanyName', dataIndex: 'companyName', key: 'companyName' },
		{ title: 'Represent', dataIndex: 'nameRepresent', key: 'nameRepresent' },
		{ title: 'HeadChef', dataIndex: 'nameHeadChef', key: 'nameHeadChef' },
		{ title: 'Driver', dataIndex: 'nameDriver', key: 'nameDriver' },
		{
			title: ' Ngày', dataIndex: 'orderDate', key: 'orderDate',
			render: (orderDate: string) => {
				const formattedDate = dayjs(orderDate).format('dddd, DD/MM/YYYY');
				return <span>{formattedDate}</span>;
			}
		},
		{
			title: 'Ca ăn', dataIndex: 'orderDetail', key: 'orderDetail',
			render: (orderDetail: any[]) =>
				orderDetail?.map((item, idx) => (
					<div key={idx}>
						{item.name}
					</div>
				)
				)
		},
		{
			title: 'Số lượng suất ăn',
			dataIndex: 'orderDetail',
			key: 'orderDetail',
			render: (orderDetail: any[]) =>
				orderDetail?.map((item, idx) => (
					<div key={idx}>
						xuất ăn: {item.price} - SL: {item.quantity}
					</div>
				)
				)
		},
		{
			title: 'Tổng giá tiền',
			dataIndex: 'totalPrice',
			key: 'totalPrice',
			render: (totalPrice: any) => `${totalPrice} đ`
		},
		{
			title: 'Trạng Thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: number) => {
				let color = ''
				let text = ''
				switch (status) {
					case 1:
						color = 'blue'
						text = 'Chờ xác nhận'
						break
					case 2:
						color = 'green'
						text = 'Đã xác nhận'
						break
					case 3:
						color = 'orange'
						text = 'Đang giao'
						break
					case 4:
						color = 'blue'
						text = 'Đã giao'
						break
					case 5:
						color = 'blue'
						text = 'Đã nhận hàng'
						break
					default:
						color = 'gray';
						text = 'Không xác định';
				}
				return <Tag color={color}>{text}</Tag>;
			}
		},
		{
			title: 'Action',
			dataIndex: 'status',
			key: 'action',
			render: (status: number, record: OrderForManeger) => {
				if (status === 2) return (
					<Space size='middle'>
						<Button
							icon={<EditOutlined />}
							onClick={() => handleEditOrder(record)}
						/>
						<Popconfirm
							title="Xóa khách hàng"
							description="Bạn có chắc chắn muốn xóa khách hàng này"
							onConfirm={() => {
								//deleteCustomer(record.customerId);
							}}
							okText="Yes"
							cancelText="No"
						>
							<Button icon={<DeleteOutlined />} danger />
						</Popconfirm>
					</Space>
				)
			}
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
				if (status === 2) return (
					<Button
						type='primary'
					>
						Xác nhận
					</Button>
				)
			}
		},
	];

	return (
		<>
			<div className='p-4 z-0'>
				<h2 className='my-5 text-center text-3xl font-semibold text-primary'>Order List</h2>
				<div className='mb-4 flex justify-between'>
					<Button
						href='manage_customer/order'
						type='primary'
						icon={<PlusOutlined />}
						onClick={() => { }}
					>
						Order
					</Button>
					<div>
						<div className='flex items-center gap-2'>
							<p>StartDate: </p>
							<DatePicker
								onChange={(date) =>
									setParams((prev) => ({
										...prev,
										StartDate: date ? dayjs(date).format('YYYY-MM-DD') : '',
									}))
								}
								value={params.StartDate ? dayjs(params.StartDate) : null}
								format='DD/MM/YYYY'
							/>
							<p>EndDate: </p>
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
							/>
						</div>
						<div className='mt-3 flex gap-3 items-center'>
							<p className='text-nowrap'>Filter by status: </p>
							<div className='w-min-'>
								<Select
									style={{ width: 100 }}
									value={params.status}
									onChange={(value) =>
										setParams((prve) => (
											{
												...prve,
												status: value
											}
										))
									}
									options={[
										{ value: '0', label: 'Tất cả' },
										{ value: '1', label: 'Chờ xác nhận' },
										{ value: '2', label: 'Đã xác nhận' },
										{ value: '3', label: 'Đang giao' },
										{ value: '4', label: 'Đã giao' },
										{ value: '5', label: 'Đã nhận hàng' },
									]}
								/>
							</div>
							<div>
								<Input.Search
									placeholder="Tìm kiếm "
									enterButton
									onChange={(value) => {
										setParams(pre => ({
											...pre,
											TextSearch: value.target.value
										}))
									}}
									style={{ width: 200 }}
								/>
							</div>
						</div>
					</div>
				</div>

				<Table<any>
					columns={columns}
					dataSource={data?.object?.Order.map((item: any, index: number) => {
						return {
							...item,
							index: (index + 1) + (params.CurrentPage - 1) * params.PageSize
						}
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
					onChange={(page) =>
						setParams((pre) => ({
							...pre,
							CurrentPage: page,
						}))
					}
					style={{ marginTop: '16px' }}
				/>
			</div>
			<EditOrderModal
				isModalVisible={isEditModalOpen}
				handleModalCancel={() => setIsEditModalOpen(false)}
				orderDetails={orderInEdit}
			/>

			<OrderDetailModal
				isModalVisible={isDetailModalOpen}
				handleModalCancel={() => setIsDetailModalOpen(false)}
				orderDetails={orderDetail}
			/>
		</>
	);
};
export default ListOrderForManager;
