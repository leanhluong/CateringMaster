	'use client';
	import React, { useEffect, useState } from 'react';
	import { Table, Input, Button, Space, Select, Form, Tag, Modal, Pagination, Divider, DatePicker, Popconfirm } from 'antd';
	import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
	import OrderDetailModal from '@/components/Customer/OrderDetail/OrderDetailModal';
	import { CUSTOMER_ENDPOINTS } from '@/api/constants';
	import fetcher from '@/api/fetcher';
	import dayjs from 'dayjs';

	export interface OrderForCustomer {
		orderID: string
		orderDate: string
		totalPrice: number
		status: number
		orderDetail: OrderDetail[]
	  }
	  
	  export interface OrderDetail {
		id: string
		name: string
		quantity: string
		price: string
	  }

	const ListOrder = () => {
		const [searchText, setSearchText] = useState('');
		const [isEditModalOpen, setIsEditModalOpen] = useState(false);
		const [orderInEdit, setOrderInEdit] = useState<OrderForCustomer | undefined>();
		const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
		const [orderDetail, setOrderDetail] = useState<OrderForCustomer | undefined>(); // State cho chi tiết đơn hàng
		const [data, setData] = useState<any>();
		const [loading, setLoading] = useState(false);
		const [params, setParams] = useState({
			PageSize: 10,
			CurrentPage: 1,
			StartDate:"",
			EndDate:"",
			status: '0',
		})

		//const { data,  } = useFetch<any>(CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_CUSTOMER, {}, {isPublic: true});

		const fetchCustomers = async () => {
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
			{ title: ' Ngày Order', dataIndex: 'orderDate', key: 'orderDate',
				render: (orderDate: string) => {
					// const formattedDate = new Date(orderDate)
					// 	.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }); 
					const formattedDate = dayjs(orderDate).format('dddd, DD/MM/YYYY');

					return <span>{formattedDate}</span>;
				}

			},
			{ title: 'Ca ăn', dataIndex: 'orderDetail', key: 'orderDetail', 
				render: (orderDetail: any[]) => 
					orderDetail?.map(item => (
						<div>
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
					orderDetail?.map(item => (
						<div>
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
				render: (status: number) =>{
					let color = ''
					let text =''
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
							color = 'purple'
							text = 'Đã giao'
							break
						case 5:
							color = 'cyan'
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
				render: (status: number) =>
					{if (status === 1) return(
								<Space size='middle'>
									<Button
										icon={<EditOutlined />}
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
							)}
			},
			{
				title: 'Detail', 
				key: 'detail',
				render: (text: string, record: OrderForCustomer) => (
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
				render: (status: number) =>
					{if (status === 4) return(
						<Button
							type='primary'
						>
							Đã nhận hàng thành công
						</Button>
					)}
			},
		];

		return (
			<>
				<div className='p-4'>
					<h2 className='my-5 text-center text-3xl font-semibold text-primary'>Order List</h2>
					<div className='mb-4 flex justify-between'>
						<Button
							href='manage_customer/order'
							type='primary'
							icon={<PlusOutlined />}
							onClick={() => {}}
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
										onChange={(value)=>
											setParams((prve)=>(
												{
													...prve,
													status:value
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

					<Table
						columns={columns}
						dataSource={data?.object?.Order.map((item: any, index: number) => {
							return {
								...item,
								index: (index + 1 ) + (params.CurrentPage -1 ) * params.PageSize
							}
						})}
						loading = {loading}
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

				<Modal
					open={isEditModalOpen}
					onCancel={handleModalCancel}
					width={'60%'}
					footer={null}
				>
				</Modal>
				<OrderDetailModal
					isModalVisible={isDetailModalOpen}
					handleModalCancel={() => setIsDetailModalOpen(false)}
					orderDetails={orderDetail}
				/>
			</>
		);
	};
	export default ListOrder;
