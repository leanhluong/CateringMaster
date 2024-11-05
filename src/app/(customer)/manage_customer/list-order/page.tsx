'use client';
import React, { useState } from 'react';
import { Table, Input, Button, Space, Pagination, Select, Form, Tag, Modal } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CreateOrder, OrderFormValues } from '@/components/Customer/CreateOrder';

const orderList = [
	{
		id: 1,
		companyName: 'Công ty A',
		representative: 'Nguyễn Văn A',
		email: 'user1@example.com',
		phone: '0123456789',
		status: ['Active'],
		date: '2014-12-24 23:12:00',
		name: 'This is production name',
		upgradeNum: 'Upgraded: 56',
	},
	{
		id: 2,
		companyName: 'Công ty A',
		representative: 'Trần Thị B',
		email: 'user2@example.com',
		phone: '0987654321',
		status: ['Suspended'],
		date: '2014-12-24 23:12:00',
		name: 'This is production name',
		upgradeNum: 'Upgraded: 56',
	},
	{
		id: 3,
		companyName: 'Công ty A',
		representative: 'Lê Văn C',
		email: 'user3@example.com',
		phone: '0123456789',
		status: ['Active'],
		date: '2014-12-24 23:12:00',
		name: 'This is production name',
		upgradeNum: 'Upgraded: 56',
	},
	{
		id: 4,
		companyName: 'Công ty A',
		representative: 'Lê Văn C',
		email: 'user3@example.com',
		phone: '0123456789',
		status: ['Suspended'],
		date: '2014-12-24 23:12:00',
		name: 'This is production name',
		upgradeNum: 'Upgraded: 56',
	},
	{
		id: 5,
		companyName: 'Công ty A',
		representative: 'Lê Văn C',
		email: 'user3@example.com',
		phone: '0123456789',
		status: ['Suspended'],
		date: '2014-12-24 23:12:00',
		name: 'This is production name',
		upgradeNum: 'Upgraded: 56',
	},
	{
		id: 6,
		companyName: 'Công ty A',
		representative: 'Lê Văn C',
		email: 'user3@example.com',
		phone: '0123456789',
		status: ['Inactive'],
		date: '2014-12-24 23:12:00',
		name: 'This is production name',
		upgradeNum: 'Upgraded: 56',
	},
] as OrderFormValues[];

interface UserItem {
	id: number;
	company: string;
	representative: string;
	sex: string;
	email: string;
	phone: string;
	status: string[];
	date: string;
	name: string;
	upgradeNum: string;
}

const Page = () => {
	const [searchText, setSearchText] = useState('');
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [data, setData] = useState();
	const [currentPage, setCurrentPage] = useState(1);
	const [itemsPerPage, setItemsPerPage] = useState(5);
	const pageSizeOptions = [5, 10, 15];
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [isModalVisible, setIsModalVisible] = useState(false);
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [currentUser, setCurrentUser] = useState<UserItem | null>(null);
	const [form] = Form.useForm();
	const [isEditModalOpen, setIsEditmodalOpen] = useState(false);
	const [orderInEdit, setOrderInEdit] = useState<OrderFormValues | undefined>();

	const handleEditOrder = (order: OrderFormValues) => {
		setOrderInEdit(order);
		setIsEditmodalOpen(true);
	};

	const handleSearch = (value: string) => {
		setSearchText(value);
		setCurrentPage(1);
	};

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const handleDelete = (id: number) => {};

	const handleAdd = () => {
		setCurrentUser(null);
		form.resetFields();
		setIsModalVisible(true);
	};

	const handleItemsPerPageChange = (value: number) => {
		setItemsPerPage(value);
		setCurrentPage(1);
	};

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const handleModalOk = () => {
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		const updatedUser = form.getFieldsValue();
		setIsModalVisible(false);
	};

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const handleModalCancel = () => {
		setIsModalVisible(false);
	};

	const columns = [
		{ title: 'ID', dataIndex: 'id', key: 'id' },
		{ title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
		{ title: 'Người đại diện', dataIndex: 'representative', key: 'representative' },
		{ title: 'Email', dataIndex: 'email', key: 'email' },
		{ title: 'Phone', dataIndex: 'phone', key: 'phone' },
		{
			title: 'Status',
			dataIndex: 'status',
			key: 'status',
			render: (status: string[]) => (
				<span>
					{status.map((sta) => {
						let color = sta === 'Active' ? 'green' : 'geekblue';
						if (sta === 'Suspended') {
							color = 'volcano';
						}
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
			render: (text: string, record: OrderFormValues) => (
				<Space size='middle'>
					<Button
						icon={<EditOutlined />}
						onClick={() => handleEditOrder(record)}
					/>
					<Button
						icon={<DeleteOutlined />}
						// onClick={() => handleDelete(record.id)}
						danger
					/>
				</Space>
			),
		},
	];

	const filteredOrders = orderList.filter((order) =>
		order.companyName?.toLowerCase().includes(searchText.toLowerCase()),
	);

	const displayedfilteredOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

	return (
		<>
			<div className='p-4'>
				<div className='mb-4 flex justify-between'>
					<div className='flex items-center'>
						<span className='font mr-2 text-lg'></span>
						<Select
							defaultValue={itemsPerPage}
							style={{ width: 70 }}
							onChange={handleItemsPerPageChange}
						>
							{pageSizeOptions.map((option) => (
								<Select.Option
									key={option}
									value={option}
								>
									{option}
								</Select.Option>
							))}
						</Select>
					</div>
					<div className='flex gap-6'>
						<Button
							type='primary'
							icon={<PlusOutlined />}
							onClick={() => handleAdd()}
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
				</div>

				<Table<OrderFormValues>
					columns={columns}
					// expandable={{ expandedRowRender }}
					dataSource={displayedfilteredOrders}
					rowKey='id'
					pagination={false}
					size='small'
				/>
				<Pagination
					current={currentPage}
					pageSize={itemsPerPage}
					total={orderList.length}
					onChange={(page) => setCurrentPage(page)}
					style={{ marginTop: '16px' }}
				/>
			</div>

			<Modal open={isEditModalOpen} width={'80%'}>
				<CreateOrder order={orderInEdit} />
			</Modal>
		</>
	);
};

export default Page;
