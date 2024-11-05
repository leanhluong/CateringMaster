'use client';

import { Button, Checkbox, Form, Input, InputNumber, Table } from 'antd';

export interface OrderFormValues {
	id?: number;
	companyName?: string;
	representative?: string;
	taxCode?: string;
	address?: string;
	session?: string[];
	mealType?: string;
	mainCourse?: string;
	mealTypePrice?: string;
	quantity30000?: number;
	quantity50000?: number;
	notes?: string;
	email?: string;
	phone?: string;
	status?: [string];
	date?: string;
	upgradeNum?: string;
	name?: string;
}

interface CreateOrderProps {
	order?: OrderFormValues;
}

export const CreateOrder = ({ order }: CreateOrderProps) => {
	const onFinish = (values: OrderFormValues) => {
		console.log('Order Form Values:', values);
	};

	const columns = [
		{
			title: 'Suất ăn',
			dataIndex: 'session',
			render: () => (
				<div style={{ display: 'flex', flexDirection: 'column' }}>
					<Checkbox value='Sáng'>Suất ăn Trưa</Checkbox> <br />
					<Checkbox value='Chiều'>Suất ăn Chiều</Checkbox> <br />
					<Checkbox value='Tối'>Suất ăn Tối</Checkbox> <br />
				</div>
			),
		},
		{
			title: 'Ca ăn',
			dataIndex: 'mealType',
			render: () => (
				<div>
					<p>Từ 11:30 đến 1:00</p> <br />
					<p>Từ 17:30 đến 18:30</p> <br />
					<p>Từ 20:00 đến 21:00</p> <br />
				</div>
			),
		},
		{
			title: 'Chi tiết',
			dataIndex: 'mainCourse',
			render: () => (
				<div>
					<p>món 1</p>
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
						<Checkbox value='30000'>Suất 30,000 VND</Checkbox>
						<InputNumber
							min={1}
							placeholder='Số lượng'
							style={{ marginLeft: '10px' }}
						/>
					</div>
					<br />
					<div style={{ display: 'flex', alignItems: 'center' }}>
						<Checkbox value='50000'>Suất 50,000 VND</Checkbox>
						<InputNumber
							min={1}
							placeholder='Số lượng'
							style={{ marginLeft: '10px' }}
						/>
					</div>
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
					columns={columns}
					dataSource={[{ key: '3' }]}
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
