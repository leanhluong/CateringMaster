'use client';
import React, { useState } from 'react';
import { Table, Input, Button, Space, Select, Form, Tag, Modal, Pagination } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CreateOrder, OrderFormValues } from '@/components/Customer/CreateOrder';
import OrderDetailModal from '@/components/Customer/OrderDetail/OrderDetailModal';
import { useFetch } from '@/api/useFetch';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';

const orderList = [
	{
		id: 1,
		companyName: 'ABC Corporation',
		representative: 'Nguyen Van A',
		taxCode: '123456789',
		address: '123 Nguyen Trai, District 1, HCMC',
		session: ['Suất ăn Trưa', 'Suất ăn Tối'],
		mainCourse: 'Cơm gà xối mỡ',
		mealTypePrice: '30,000',
		quantity30000: 5,
		quantity50000: 4,
		notes: 'Vui lòng giao trước 11:30',
		status: ['Chờ xác nhận'],
		headchef: 'Lê Anh Lương',
	},
	{
		id: 2,
		companyName: 'XYZ Trading',
		representative: 'Tran Thi B',
		taxCode: '987654321',
		address: '456 Le Loi, District 3, HCMC',
		session: ['Suất ăn Tối'],
		mainCourse: 'Bò kho bánh mì',
		mealTypePrice: '50,000',
		quantity30000: 0,
		quantity50000: 3,
		notes: 'Giao hàng vào lúc 18:00',
		status: ['Xác nhận'],
		headchef: 'Nguyễn Đăng Khoa',
	},
	{
		id: 3,
		companyName: 'Tech Solutions Ltd',
		representative: 'Pham Minh C',
		taxCode: '111222333',
		address: '789 Hai Ba Trung, District 5, HCMC',
		session: ['Suất ăn Trưa'],
		mainCourse: 'Phở bò',
		mealTypePrice: '30,000',
		quantity30000: 7,
		quantity50000: 0,
		notes: '',
		status: ['Đang giao'],
		headchef: 'Hoàng Minh Quân',
	},
	{
		id: 4,
		companyName: 'Green Earth Co.',
		representative: 'Le Thi D',
		taxCode: '444555666',
		address: '1010 Pham Van Dong, Thu Duc, HCMC',
		session: ['Suất ăn Trưa', 'Suất ăn Tối'],
		mainCourse: 'Cơm sườn, Canh chua cá',
		mealTypePrice: '80,000',
		quantity30000: 4,
		quantity50000: 3,
		notes: 'Không dùng ống hút nhựa',
		status: ['Đã giao thành công'],
		headchef: 'Jony',
	},
	{
		id: 5,
		companyName: 'Urban Foods',
		representative: 'Nguyen Van E',
		taxCode: '333444555',
		address: '202 Vo Thi Sau, District 3, HCMC',
		session: ['Suất ăn Sáng'],
		mainCourse: 'Bánh mì ốp la',
		mealTypePrice: '50,000',
		quantity30000: 0,
		quantity50000: 5,
		notes: 'Giao đúng 8:00 sáng',
		status: ['Đã nhận hàng'],
		headchef: 'Kenly',
	},
] as OrderFormValues[];

const ListOrder = () => {
	const [searchText, setSearchText] = useState('');
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [orderInEdit, setOrderInEdit] = useState<OrderFormValues | undefined>();
	const [form] = Form.useForm();
	const [orders, setOrders] = useState(orderList);
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [orderDetail, setOrderDetail] = useState<OrderFormValues | undefined>(); // State cho chi tiết đơn hàng
	const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 2,
        CurrentPage: 1,
    })

	const { data,  } = useFetch<any>(CUSTOMER_ENDPOINTS.LIST_ORDER, {}, {isPublic: true});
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
	const handleReceived = (id: number | undefined) => {
		if (id !== undefined) {
			setOrders((prevOrders) =>
				prevOrders.map((order) => (order.id === id ? { ...order, status: ['ĐÃ NHẬN HÀNG'] } : order)),
			);
		}
	};

	const handleShowDetails = (order: OrderFormValues) => {
		setOrderDetail(order); // Đặt chi tiết đơn hàng vào state
		setIsDetailModalOpen(true);
	};

	const columns = [
		{ title: 'ID', dataIndex: 'id', key: 'id' },
		{ title: 'Thứ / Ngày', dataIndex: 'companyName', key: 'companyName' },
		{ title: 'Người Bếp Trưởng', dataIndex: 'headchef', key: 'headchef' },
		{
			title: 'Số lượng suất ăn',
			key: 'quantity',
			render: (record: OrderFormValues) => (
				<span>
					xuất 30k: {record.quantity30000 || 0} ,
					<br />
					xuất 50k: {record.quantity50000 || 0}
				</span>
			),
		},
		{
			title: 'Tổng giá tiền',
			key: 'totalAmount',
			render: (record: OrderFormValues) => (
				<span>{(record.quantity30000 || 0) * 30000 + 50000 * (record.quantity50000 || 0)} VND</span>
			),
		},
		{
			title: 'Trạng Thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: string[]) => (
				<span>
					{status.map((sta) => {
						let color = sta === 'Chờ xác nhận' ? 'green' : 'geekblue';
						if (sta === 'Đã nhận hàng') color = 'volcano';
						return (
							<Tag
								color={color}
								key={sta}
							>
								{sta.toUpperCase()}
							</Tag>
						);
					})}
				</span>
			),
		},
		{
			title: 'Action',
			key: 'action',
			render: (text: string, record: OrderFormValues) =>
				record.status?.includes('Chờ xác nhận') ? (
					<Space size='middle'>
						<Button
							icon={<EditOutlined />}
							onClick={() => handleEditOrder(record)}
						/>
						<Button
							icon={<DeleteOutlined />}
							danger
						/>
					</Space>
				) : null,
		},
		{
			title: 'Detail', // Thêm cột Detail
			key: 'detail',
			render: (text: string, record: OrderFormValues) => (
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
			key: 'receivedButton',
			render: (text: string, record: OrderFormValues) =>
				record.status?.includes('Đã giao thành công') ? (
					<Button
						type='primary'
						onClick={() => handleReceived(record.id)}
					>
						Đã nhận hàng thành công
					</Button>
				) : null,
		},
	];

	const filteredOrders = orderList.filter((order) =>
		order.companyName?.toLowerCase().includes(searchText.toLowerCase()),
	);

	return (
		<>
			<div className='p-4'>
				<div className='mb-4 flex justify-between'>
					<Button
						type='primary'
						icon={<PlusOutlined />}
						onClick={() => {}}
					>
						Thêm người dùng
					</Button>
					<Input.Search
						placeholder='Tìm kiếm người dùng'
						enterButton
						onSearch={handleSearch}
						style={{ width: 200 }}
					/>
				</div>

				<Table<OrderFormValues>
					columns={columns}
					dataSource={filteredOrders}
					rowKey='id'
					pagination={false}
					size='small'
				/>
				<Pagination
					current={params.CurrentPage}
					pageSize={params.PageSize}
					total={orderList.length}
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
