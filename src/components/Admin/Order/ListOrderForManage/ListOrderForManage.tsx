'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Tag, Modal, Pagination, DatePicker, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import OrderDetailModal from '../OrderDetail/OrderDetailManageModal';
import EditOrderModal from '../EditOrder/EditOrderManageModal';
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

const ordersss: OrderForManeger[] = [
	{
		orderID: "ORD001",
		companyName: "ABC Corp",
		address: "123 Main Street, City A",
		nameRepresent: "John Doe",
		nameHeadChef: "Chef Gordon",
		nameDriver: "James Smith",
		totalPrice: 500,
		status: 1,
		orderDate: "2024-11-24",
		orderDetail: [
			{ id: "D001", name: "Chicken Curry", quantity: "10", price: "50" },
			{ id: "D002", name: "Rice", quantity: "20", price: "10" },
		],
	},
	{
		orderID: "ORD002",
		companyName: "XYZ Ltd",
		address: "456 Elm Street, City B",
		nameRepresent: "Jane Doe",
		nameHeadChef: "Chef Oliver",
		nameDriver: "Emily Davis",
		totalPrice: 300,
		status: 2,
		orderDate: "2024-11-23",
		orderDetail: [
			{ id: "D003", name: "Beef Stew", quantity: "15", price: "20" },
			{ id: "D004", name: "Salad", quantity: "10", price: "15" },
		],
	},
	{
		orderID: "ORD003",
		companyName: "Tech Solutions",
		address: "789 Oak Street, City C",
		nameRepresent: "Michael Scott",
		nameHeadChef: "Chef Alice",
		nameDriver: "Robert Brown",
		totalPrice: 400,
		status: 3,
		orderDate: "2024-11-22",
		orderDetail: [
			{ id: "D005", name: "Fish Fry", quantity: "12", price: "30" },
			{ id: "D006", name: "Fries", quantity: "20", price: "10" },
		],
	},
	{
		orderID: "ORD004",
		companyName: "Foodies Inc",
		address: "159 Pine Street, City D",
		nameRepresent: "Sarah Connor",
		nameHeadChef: "Chef Bob",
		nameDriver: "William Johnson",
		totalPrice: 200,
		status: 4,
		orderDate: "2024-11-21",
		orderDetail: [
			{ id: "D007", name: "Pasta", quantity: "15", price: "25" },
			{ id: "D008", name: "Garlic Bread", quantity: "30", price: "5" },
		],
	},
	{
		orderID: "ORD005",
		companyName: "Healthy Foods",
		address: "951 Maple Avenue, City E",
		nameRepresent: "Laura Wilson",
		nameHeadChef: "Chef Clara",
		nameDriver: "George Walker",
		totalPrice: 350,
		status: 5,
		orderDate: "2024-11-20",
		orderDetail: [
			{ id: "D009", name: "Grilled Chicken", quantity: "10", price: "35" },
			{ id: "D010", name: "Veggies", quantity: "20", price: "12" },
		],
	},
	{
		orderID: "ORD006",
		companyName: "Vegan Delight",
		address: "321 Birch Lane, City F",
		nameRepresent: "David Adams",
		nameHeadChef: "Chef Lily",
		nameDriver: "Ethan Wright",
		totalPrice: 280,
		status: 6,
		orderDate: "2024-11-19",
		orderDetail: [
			{ id: "D011", name: "Tofu Stir-fry", quantity: "15", price: "18" },
			{ id: "D012", name: "Brown Rice", quantity: "20", price: "10" },
		],
	},
	{
		orderID: "ORD007",
		companyName: "Corporate Eats",
		address: "147 Cedar Road, City G",
		nameRepresent: "Rebecca Miller",
		nameHeadChef: "Chef Patrick",
		nameDriver: "Matthew Evans",
		totalPrice: 450,
		status: 7,
		orderDate: "2024-11-18",
		orderDetail: [
			{ id: "D013", name: "Steak", quantity: "10", price: "40" },
			{ id: "D014", name: "Mashed Potatoes", quantity: "20", price: "15" },
		],
	},
	{
		orderID: "ORD008",
		companyName: "Quick Serve",
		address: "753 Spruce Drive, City H",
		nameRepresent: "Chris Carter",
		nameHeadChef: "Chef Hannah",
		nameDriver: "Liam Martinez",
		totalPrice: 250,
		status: 8,
		orderDate: "2024-11-17",
		orderDetail: [
			{ id: "D015", name: "Sandwich", quantity: "30", price: "8" },
			{ id: "D016", name: "Soup", quantity: "15", price: "12" },
		],
	},
	{
		orderID: "ORD009",
		companyName: "Fresh Meals",
		address: "852 Walnut Avenue, City I",
		nameRepresent: "Natalie Green",
		nameHeadChef: "Chef Emma",
		nameDriver: "Benjamin White",
		totalPrice: 380,
		status: 9,
		orderDate: "2024-11-16",
		orderDetail: [
			{ id: "D017", name: "Burgers", quantity: "25", price: "15" },
			{ id: "D018", name: "Coleslaw", quantity: "20", price: "5" },
		],
	},
	{
		orderID: "ORD010",
		companyName: "Daily Treats",
		address: "159 Willow Blvd, City J",
		nameRepresent: "Mark Taylor",
		nameHeadChef: "Chef Sophie",
		nameDriver: "Jack Thompson",
		totalPrice: 300,
		status: 10,
		orderDate: "2024-11-15",
		orderDetail: [
			{ id: "D019", name: "Pizza", quantity: "10", price: "25" },
			{ id: "D020", name: "Soda", quantity: "30", price: "5" },
		],
	},
];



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
					dataSource={ordersss.map((item: any, index: number) => {
					// dataSource={data?.object?.Order.map((item: any, index: number) => {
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
