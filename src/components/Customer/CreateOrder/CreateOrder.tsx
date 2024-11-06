'use client';

import { Button, Checkbox, Form, Input, InputNumber, Table } from 'antd';
import { useState, useEffect } from 'react';

export interface OrderFormValues {
	id?: number;
	companyName?: string;
	representative?: string;
	taxCode?: string;
	address?: string;
	session?: string[];
	totalAmount?: string;
	mainCourse?: string;
	mealTypePrice?: string;
	quantity30000?: number;
	quantity50000?: number;
	notes?: string;
	status?: [string];
	headchef?: string;
	phone?: string;
}

interface CreateOrderProps {
	order?: OrderFormValues;
}

export const CreateOrder = ({ order }: CreateOrderProps) => {
	const [quantity30000, setQuantity30000] = useState(0);
	const [quantity50000, setQuantity50000] = useState(0);
	const [total, setTotal] = useState(0);
	const [is30000Checked, setIs30000Checked] = useState(false);
	const [is50000Checked, setIs50000Checked] = useState(false);

	const onFinish = (values: OrderFormValues) => {
		console.log('Order Form Values:', values);
	};

	const updateTotal = () => {
		let totalAmount = 0;
		if (is30000Checked) {
			totalAmount += quantity30000 * 30000;
		}
		if (is50000Checked) {
			totalAmount += quantity50000 * 50000;
		}
		setTotal(totalAmount);
	};

	useEffect(() => {
		updateTotal();
	}, [quantity30000, quantity50000, is30000Checked, is50000Checked]);

	const handleQuantityChange30000 = (value: number | null) => {
		setQuantity30000(value || 0);
	};

	const handleQuantityChange50000 = (value: number | null) => {
		setQuantity50000(value || 0);
	};

	const handleCheckboxChange30000 = (e: any) => {
		setIs30000Checked(e.target.checked);
	};

	const handleCheckboxChange50000 = (e: any) => {
		setIs50000Checked(e.target.checked);
	};

	const columns1 = [
		{
			title: 'Suất ăn',
			dataIndex: 'session',
			render: () => (
				<div style={{ display: 'flex', flexDirection: 'column' }}>
					<Checkbox value={false}>Suất ăn Trưa (Từ 11:30 đến 1:00)</Checkbox> <br />
				</div>
			),
		},
		{
			title: 'thứ 2, (26/7)',
			dataIndex: 'mainCourse',
			render: () => (
				<div>
					<p>món 1</p>
					<p>món 1</p>
					<p>món 1</p>
					<p>món 1</p>
					<p>Cơm trắng</p>
				</div>
			),
		},
		{
			title: 'Loại suất ăn & Số lượng',
			dataIndex: 'mealTypePrice',
			render: () => (
				<div style={{ display: 'flex', flexDirection: 'column' }}>
					<div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
						<Checkbox value={false} onChange={handleCheckboxChange30000}>Suất 30,000 VND</Checkbox>
						<InputNumber
							min={1}
							value={quantity30000}
							onChange={handleQuantityChange30000}
							placeholder='Số lượng'
							style={{ marginLeft: '10px' }}
						/>
					</div>
					<div style={{ display: 'flex', alignItems: 'center' }}>
						<Checkbox value={false} onChange={handleCheckboxChange50000}>Suất 50,000 VND</Checkbox>
						<InputNumber
							min={1}
							value={quantity50000}
							onChange={handleQuantityChange50000}
							placeholder='Số lượng'
							style={{ marginLeft: '10px' }}
						/>
					</div>
				</div>
			),
		},
		{
			title: 'Tổng số tiền',
			dataIndex: 'totalAmount',
			render: () => (
				<div>
					<h2 className='font-semibold'>{total.toLocaleString()} VND</h2>
				</div>
			),
		},
	];

	return (
		<div className='container mx-auto mt-8 p-6'>
			<h2 className='mb-8 text-center text-3xl font-semibold'>Order Form</h2>

			<Form
				name='order'
				onFinish={onFinish}
				layout='horizontal'
				className='order-form'
			>
				<Form.Item
					name='companyName'
					label='Tên CT'
					rules={[{ required: true, message: 'Vui lòng nhập tên công ty!' }]}
					initialValue={order?.companyName}
				>
					<Input placeholder='VD: Cty cổ phần ABC' />
				</Form.Item>

				<Form.Item
					name='representative'
					label='Người đại diện'
					rules={[{ required: true, message: 'Vui lòng nhập tên người đại diện!' }]}
					initialValue={order?.representative}
				>
					<Input placeholder='Người đại diện' />
				</Form.Item>

				<Form.Item
					name='taxCode'
					label='Mã số thuế'
					rules={[{ required: true, message: 'Vui lòng nhập mã số thuế!' }]}
					initialValue={order?.taxCode}
				>
					<Input placeholder='Mã số thuế' />
				</Form.Item>

				<Form.Item
					name='address'
					label='Địa chỉ'
					rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
					initialValue={order?.address}
				>
					<Input placeholder='Địa chỉ' />
				</Form.Item>
				<Table
					columns={columns1}
					dataSource={[{ key: '1' }]}
					pagination={false}
					bordered
				/>

				<div className='mt-4'>
					<Form.Item
						name='notes'
						initialValue={order?.notes}
					>
						<Input.TextArea
							placeholder='Ghi chú'
							rows={6}
							style={{ width: '100%' }}
						/>
					</Form.Item>
				</div>

				<Form.Item>
					<Button
						type='primary'
						htmlType='submit'
						className='mt-4 w-full uppercase'
					>
						Gửi
					</Button>
				</Form.Item>
			</Form>
		</div>
	);
};
