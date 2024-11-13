'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Form, Tag, Modal, Pagination, Divider, DatePicker } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CreateOrder, OrderFormValues } from '@/components/Customer/CreateOrder';
import OrderDetailModal from '@/components/Customer/OrderDetail/OrderDetailModal';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';


const ListOrder = () => {
	const [searchText, setSearchText] = useState('');
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [orderInEdit, setOrderInEdit] = useState<OrderFormValues | undefined>();
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderDetail, setOrderDetail] = useState<OrderFormValues | undefined>(); // State cho chi tiết đơn hàng
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
    })

	//const { data,  } = useFetch<any>(CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_CUSTOMER, {}, {isPublic: true});

	const fetchCustomers = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_CUSTOMER}?PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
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

	const handleEditOrder = (order: OrderFormValues) => {
		setOrderInEdit(order);
		setIsEditModalOpen(true);
	};

	const handleSearch = (value: string) => {
		setSearchText(value);
	};

	const handleModalCancel = () => {
		setIsEditModalOpen(false);
	};

	// chuyển đổi trạng thái
	// const handleReceived = (id: number | undefined) => {
	// 	if (id !== undefined) {
	// 		setOrders((prevOrders) =>
	// 			prevOrders.map((order) => (order.id === id ? { ...order, status: ['ĐÃ NHẬN HÀNG'] } : order)),
	// 		);
	// 	}
	// };

	const handleShowDetails = (order: OrderFormValues) => {
		setOrderDetail(order); // Đặt chi tiết đơn hàng vào state
		setIsDetailModalOpen(true);
	};

	  

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: ' Ngày', dataIndex: 'orderDate', key: 'orderDate',
			render: (orderDate: string) => {
				const formattedDate = new Date(orderDate)
					.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }); 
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
			render: (status: number) =>
				{if (status === 1) return(
							<Space size='middle'>
								<Button
									icon={<EditOutlined />}
								/>
								<Button
									icon={<DeleteOutlined />}
									danger
								/>
							</Space>
						)}
		},
		{
			title: 'Detail', 
			key: 'detail',
			render: (text: string, record: OrderFormValues) => (
				<Button
					type='link'
					//onClick={() => handleShowDetails(record)}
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
				<div className='mb-4 flex justify-between'>
					<Button
						href='manage_customer/order'
						type='primary'
						icon={<PlusOutlined />}
						onClick={() => {}}
					>
						Order
					</Button>
					<DatePicker
					className=''
					// onChange={}
					// value={}
					format='DD/MM/YYYY'
					/>
				</div>

				<Table<OrderFormValues>
					columns={columns}
					dataSource={data?.object?.Order.map((item: any, index: number) => {
						return {
							...item,
							index: (index + 1 ) + (params.CurrentPage -1 ) * params.PageSize
						}
					})}
					loading = {loading}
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

			<Modal
				open={isEditModalOpen}
				onCancel={handleModalCancel}
				width={'60%'}
				footer={null}
			>
				<CreateOrder order={orderInEdit} />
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
