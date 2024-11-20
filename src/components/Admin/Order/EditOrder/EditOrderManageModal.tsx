import React, { useMemo } from 'react';
import { Modal, Form, Input, Button, Select, Table, Space, InputNumber } from 'antd';
import dayjs from 'dayjs';
import { ColumnsType } from 'antd/es/table';
import { OrderDetail, OrderForManeger } from '../ListOrderForManage/ListOrderForManage';

interface EditOrderModalProps {
	isModalVisible: boolean;
	handleModalCancel: () => void;
	orderDetails: OrderForManeger | undefined;
}

const EditOrderModal: React.FC<EditOrderModalProps> = ({ isModalVisible, handleModalCancel, orderDetails }) => {
	const [form] = Form.useForm();
	// const initialValues = useMemo(() => {
	// 	return {...orderDetails	}
	// }, [])

	const columns: ColumnsType<OrderDetail> = [
		{
			title: 'Ca ăn',
			dataIndex: 'name',
			key: 'name',
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (value, record) => {
				console.log(record);
				return (
					<Form.Item name={`quantity-${record.id}`}>
						<InputNumber min={0} />
					</Form.Item>
				);
			},
		},
		{
			title: 'Đơn giá',
			dataIndex: 'price',
			key: 'price',
			render: (price: number) => `${price} đ`,
		},
	];

	const onFinish = (values: any) => {
		console.log('values', values);
	}
	if (!orderDetails) return null;

	return (
		<Modal
			title={`Chi tiết đơn hàng: ${orderDetails.orderID}`}
			open={isModalVisible}
			onCancel={handleModalCancel}
			footer={null}
			width={800}
		>
			<Form
				form={form}
				layout='vertical'
				initialValues={orderDetails}
				onFinish={onFinish}
			>
				<Form.Item
					label='Tên công ty'
					name='companyName'
				>
					<Input readOnly />
				</Form.Item>
				<Form.Item
					label='Người đại diện'
					name='nameRepresent'
				>
					<Input readOnly />
				</Form.Item>
				<Form.Item
					label='Đầu bếp'
					name='nameHeadChef'
				>
					<Select
						placeholder={orderDetails.nameHeadChef}
						options={[
							{ value: 1, label: 'Chờ xác nhận' },
							{ value: 2, label: 'Đã xác nhận' },
							{ value: 3, label: 'Đang giao' },
							{ value: 4, label: 'Đã giao' },
							{ value: 5, label: 'Đã nhận hàng' },
						]}
					/>
				</Form.Item>
				<Form.Item
					label='Tài xế'
					name='nameDriver'
				>
					<Select
						placeholder={orderDetails.nameHeadChef}
						options={[
							{ value: 1, label: 'Chờ xác nhận' },
							{ value: 2, label: 'Đã xác nhận' },
							{ value: 3, label: 'Đang giao' },
							{ value: 4, label: 'Đã giao' },
							{ value: 5, label: 'Đã nhận hàng' },
						]}
					/>
				</Form.Item>
				<Form.Item
					label='Trạng thái'
					name='status'
				>
					<Select
						options={[
							{ value: 1, label: 'Chờ xác nhận' },
							{ value: 2, label: 'Đã xác nhận' },
							{ value: 3, label: 'Đang giao' },
							{ value: 4, label: 'Đã giao' },
							{ value: 5, label: 'Đã nhận hàng' },
						]}
					/>
				</Form.Item>
				<Table
					dataSource={orderDetails.orderDetail}
					columns={columns}
					rowKey='id'
					pagination={false}
				/>
				<Space className='mt-4'>
					<Button
						type='primary'
						htmlType='submit'
					// onClick={() => {
					// 	console.log('Saving changes...');

					// 	console.log('adasd', form.getFieldsValue());
					// }}
					>
						Lưu
					</Button>
					<Button onClick={handleModalCancel}>Hủy</Button>
				</Space>
			</Form>
		</Modal>
	);
};

export default EditOrderModal;
