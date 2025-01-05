'use client';
import React, { useState, useEffect } from 'react';
import { Table, Form, Space, Button, Pagination, DatePicker, Modal, InputNumber, Input, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axiosInstance from '@/api/axiosInstance';
import fetcher from '@/api/fetcher';

interface IngredientItem {
	ingredientOrderID: string
	key: number;
	name: string;
	quantity: number;
	quantityMissing: number;
	unit: string;
	price: number;
	total: number;
	supplier: string[];
	status: number;
	dateReceived: string;
}

const ConfirmIngredient = () => {
	const [data, setData] = useState<IngredientItem[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [date, setDate] = useState(dayjs().add(7,'hour'));
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
	});
	const [loading, setLoading] = useState<boolean>(false);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [selectedIngredient, setSelectedIngredient] = useState<IngredientItem | null>(null);
	const [modalForm] = Form.useForm();

	const handleNo = (ingredient: IngredientItem) => {
		setSelectedIngredient(ingredient);
		setIsModalVisible(true);
	};

	const handleConfirm = async (ingredientOrderID: any) => {
		try {
			const payload = {
				ingredientOrderID: ingredientOrderID,
				isEnough: true,
			};

			const response = await fetcher('/api/Ingredient/ConfirmListIngredient', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});

			if (response.ok) {
				message.success('Xác nhận nguyên liệu thành công');
				getAllIngredientList();
			} else {
				message.error('xác nhận thất bại');
			}
		} catch (error) {
			console.error('Error', error);
		}
	};

	const handleModalOk = async () => {
		try {
			const values = await modalForm.validateFields();
			const payload = {
				ingredientOrderID: selectedIngredient?.ingredientOrderID,
				isEnough: false,
				notes: values.notes,
				quantityMissing: values.quantityMissing,
			};

			const response = await fetcher('/api/Ingredient/ConfirmListIngredient', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});

			if (response.ok) {
				message.success('từ chối xác nhận nguyên liệu thành công');
				getAllIngredientList();
			} else {
				message.error('từ chối thất bại');
			}
		} catch (error) {
			console.error('Error', error);
		} finally {
			setIsModalVisible(false);
			modalForm.resetFields();
		}
	};

	const handleModalCancel = () => {
		setIsModalVisible(false);
		modalForm.resetFields();
	};

	const getAllIngredientList = async () => {
		try {
			setLoading(true);
			const res = await axiosInstance.get<any, any>('/Ingredient/GetAllIngredientList', {
				params: {
					PageSize: params.PageSize,
					CurrentPage: params.CurrentPage,
					RequireDate: date,
				},
			});
			if (!!res?.isError) return;
			setData(res?.data?.object?.Ingredients);
			setTotal(res?.data?.object?.Total);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		getAllIngredientList();
	}, [params, date]);

	const columns = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
			width: 50,
			render: (_: any, record: IngredientItem, index: number) => (
				<div className='text-center'>{params.PageSize * (params.CurrentPage - 1) + index + 1}</div>
			),
		},
		{
			title: 'Tên nguyên liệu',
			dataIndex: 'ingredientName',
			key: 'ingredientName',
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (quantity: any, record: IngredientItem) => (
				<div>
					{quantity ? parseFloat(quantity).toFixed(2) : '0'} {record.unit}
				</div>
			),
		},
		{
			title: 'Thiếu',
			dataIndex: 'quantityMissing',
			key: 'quantityMissing',
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
		},
		{
			title: 'Tổng tiền',
			dataIndex: 'total',
			key: 'total',
		},
		{
			title: 'Nhà cung cấp',
			dataIndex: 'supplierName',
			key: 'supplierName',
		},
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: number) => {
				if (status === 3) {
					return 'Thiếu';
				} else if (status === 2) {
					return 'Đủ';
				} else {
					return 'Chờ xác nhận';
				}
			},
		},
		{
			title: 'Action',
			dataIndex: 'status',
			key: 'status',
			render: (status: number, record: IngredientItem) => (
				status === 1 &&
				<Space size='middle'>

					<Button
						onClick={() => handleConfirm(record?.ingredientOrderID)}
						icon={<CheckCircleOutlined style={{ color: '#52c41a', fontSize: '24px' }} />}
					/>
					<Button
						onClick={() => handleNo(record)}
						icon={<CloseCircleOutlined style={{ color: '#f5222d', fontSize: '24px' }} />}
					/>
				</Space>

			),
		},
	];

	return (
		<Form layout='vertical'>
			<div className='mt-4 p-4'>
				<div className='mb-4 flex items-center justify-between'>
					<h1 className='mb-4 font-semibold uppercase'>Xác nhận nguyên liệu</h1>
					<DatePicker
						value={date}
						onChange={(newDate) => setDate(newDate.add(7,'hour'))}
						className='w-48'
					/>
				</div>
				<Table
					columns={columns}
					dataSource={data}
					pagination={false}
					rowKey='key'
					size='small'
				/>
				<Pagination
					current={params.CurrentPage}
					pageSize={params.PageSize}
					total={total}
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
			</div>

			<Modal
				title='Xác nhận nguyên liệu'
				open={isModalVisible}
				onOk={handleModalOk}
				onCancel={handleModalCancel}
			>
				<Form
					form={modalForm}
					layout='vertical'
				>
					<Form.Item
						label='Ghi chú'
						name='notes'
					>
						<Input.TextArea rows={4} />
					</Form.Item>
					<Form.Item
						label='Số lượng thiếu'
						name='quantityMissing'
						rules={[{ required: true, message: 'Vui lòng nhập số lượng thiếu!' }]}
					>
						<InputNumber
							min={0}
							className='w-full'
						/>
					</Form.Item>
				</Form>
			</Modal>
		</Form>
	);
};

export default ConfirmIngredient;
