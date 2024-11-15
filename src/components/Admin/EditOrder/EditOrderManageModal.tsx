import React from 'react';
import { Modal, Form, Input, Button, Select, Table, Space, InputNumber } from 'antd';
import { OrderForManeger } from '../ListOrderForManage/ListOrderForManage';
import dayjs from 'dayjs';

interface EditOrderModalProps {
	isModalVisible: boolean;
	handleModalCancel: () => void;
	orderDetails: OrderForManeger | undefined;
}

const EditOrderModal: React.FC<EditOrderModalProps> = ({ isModalVisible, handleModalCancel, orderDetails }: any) => {
	if (!orderDetails) return null;

	const [form] = Form.useForm();

	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'name',
			key: 'name',
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
		},
		{
			title: 'Đơn giá',
			dataIndex: 'price',
			key: 'price',
			render: (price: number) => `${price} đ`,
		},
	];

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
			>
				<Form.Item
					label='Tên công ty'
					name='companyName'
				>
					<Input
                        value={orderDetails.companyName}
                        readOnly
                    />
				</Form.Item>
				<Form.Item
					label='Người đại diện'
					name='nameRepresent'
				>
					<Input
                        value={orderDetails.nameRepresent}
                        readOnly
                    />
				</Form.Item>
				<Form.Item
					label='Đầu bếp'
					name='nameHeadChef'
				>
					<Select
                        placeholder = {orderDetails.nameHeadChef}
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
                        placeholder = {orderDetails.nameHeadChef}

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
						onClick={() => console.log('Saving changes...')}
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
