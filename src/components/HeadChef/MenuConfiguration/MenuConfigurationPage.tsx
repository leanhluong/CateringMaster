'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Modal, Form, Input, Select, InputNumber } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import fetcher from '@/api/fetcher';

const MenuConfigurationPage = () => {
	const [loading, setLoading] = useState(false);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [isEditing, setIsEditing] = useState(false); // Track if it's editing or creating
	const [data, setData] = useState<any>();

	const [form] = Form.useForm();

	const formatDataForTable = (data: any) => {
		return data.object.flatMap((menuCate: any, index: number) =>
			menuCate.subMenuCates.map((subMenuCate: any, subIndex: number) => ({
				key: `${index}-${subIndex}`,
				index: subIndex + 1,
				name: subMenuCate.menuCateName,
				foodType: subMenuCate.menuDishCates.map((dish: any) => dish.dishCategoryName),
				fromPrice: subMenuCate.minValue,
				toPrice: subMenuCate.maxValue,
			}))
		);
	};
	

	const getDataMenuConfig = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				'/api/Menu/GetListMenuCateForSetting',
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
		getDataMenuConfig();
	}, []);

	
	const handleCreate = () => {
		form.resetFields();
		setIsEditing(false);
		setIsModalVisible(true);
	};

	const handleEdit = (record: any) => {
		form.setFieldsValue({
			...record,
			foodType: record.foodType.join(', '),
		});
		setIsEditing(true);
		setIsModalVisible(true);
	};

	const handleOk = () => {
		form.validateFields().then((values) => {
			if (isEditing) {
				console.log('Edited:', values);
			} else {
				console.log('Created:', values);
			}
			setIsModalVisible(false);
		});
	};

	const handleCancel = () => {
		setIsModalVisible(false);
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{
			title: 'Tên',
			dataIndex: 'name',
			key: 'name',
		},
		{
			title: 'Loại món ăn',
			dataIndex: 'foodType',
			key: 'foodType',
		},
		{
			title: 'Giá từ',
			dataIndex: 'fromPrice',
			key: 'fromPrice',
		},
		{
			title: 'Đến giá',
			dataIndex: 'toPrice',
			key: 'toPrice',
		},
		{
			title: 'Hành động',
			key: 'action',
			render: (_: any, record: any) => (
				<Button
					onClick={() => handleEdit(record)}
					type='link'
				>
					Sửa
				</Button>
			),
		},
	];
	return (
		<div className='min-h-screen bg-gray-100 p-6'>
			<div className='rounded bg-white p-4 shadow'>
				<h1 className='mb-4 text-xl font-semibold'>Cấu hình thực đơn</h1>
				<div className='tabs mb-4'>
					<Button className='mr-2'>Cơm suất</Button>
					<Button className='mr-2'>Món nước</Button>
					<Button icon={<PlusOutlined />}>Thêm loại món ăn</Button>
				</div>
				<Table
					columns={columns}
					pagination={false}
					bordered
				/>
				<div className='mt-4 flex justify-center'>
					<Button
						onClick={handleCreate}
						type='dashed'
						icon={<PlusOutlined />}
					>
						Thêm loại món ăn
					</Button>
				</div>
			</div>

			{/* Modal for creating or editing */}
			<Modal
				title={isEditing ? 'Sửa loại món ăn' : 'Tạo loại món ăn'}
				open={isModalVisible}
				onOk={handleOk}
				onCancel={handleCancel}
				okText={isEditing ? 'Cập nhật' : 'Tạo mới'}
			>
				<Form
					form={form}
					layout='vertical'
				>
					<Form.Item
						label='Tên'
						name='name'
						rules={[{ required: true, message: 'Vui lòng nhập tên loại món ăn' }]}
					>
						<Input />
					</Form.Item>
					<Form.Item
						label='Khoảng giá'
						name='priceRange'
						rules={[{ required: true, message: 'Vui lòng nhập khoảng giá' }]}
					>
						<Input.Group compact>
							<Form.Item
								name='fromPrice'
								noStyle
							>
								<InputNumber
									style={{ width: '48%' }}
									placeholder='Từ giá'
								/>
							</Form.Item>
							<span className='mx-2'>~</span>
							<Form.Item
								name='toPrice'
								noStyle
							>
								<InputNumber
									style={{ width: '48%' }}
									placeholder='Đến giá'
								/>
							</Form.Item>
						</Input.Group>
					</Form.Item>
					<Form.Item label='Cấu hình loại món ăn'>
						<Table
							dataSource={[
								{ key: '1', foodType: 'Món mặn chính', ratio: 50, style: 'Mặc định' },
								{ key: '2', foodType: 'Món mặn phụ', ratio: 30, style: 'Mặc định' },
								{ key: '3', foodType: 'Món tráng miệng', ratio: null, style: 'Tùy chọn' },
								{ key: '3', foodType: 'Món tráng miệng', ratio: null, style: 'Tùy chọn' },
								{ key: '3', foodType: 'Món tráng miệng', ratio: null, style: 'Tùy chọn' },
							]}
							columns={[
								{
									title: 'Loại món ăn',
									dataIndex: 'foodType',
									key: 'foodType',
									render: (value) => (
										<Select
											defaultValue={value}
											style={{ width: '100%' }}
										>
											<Select.Option value='Món mặn chính'>Món mặn chính</Select.Option>
											<Select.Option value='Món mặn phụ'>Món mặn phụ</Select.Option>
											<Select.Option value='Món tráng miệng'>Món tráng miệng</Select.Option>
										</Select>
									),
								},
								{
									title: 'Tỉ lệ (%)',
									dataIndex: 'ratio',
									key: 'ratio',
									render: (value, record) => (
										<InputNumber
											defaultValue={value}
											style={{ width: '100%' }}
										/>
									),
								},
								{
									title: 'Số lượng',
									dataIndex: 'quantity',
									key: 'quantity',
									render: (value, index) => (
										<InputNumber
											defaultValue={value}
											style={{ width: '100%' }}
										/>
									),
								},						
							]}
							pagination={false}
							bordered
							
						/>
					</Form.Item>
					
				</Form>
			</Modal>
		</div>
	);
};

export default MenuConfigurationPage;
