import React from 'react';
import { Modal, Table, Tag } from 'antd';
import { OrderForManeger } from '../ListOrderForManage/ListOrderForManage';
import dayjs from 'dayjs';

interface OrderDetailModalProps {
	isModalVisible: boolean;
	handleModalCancel: () => void;
	orderDetails: OrderForManeger | undefined;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
	isModalVisible,
	handleModalCancel,
	orderDetails,
}: any) => {
	if (!orderDetails) return null;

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
			<div className='mb-4'>
				<p>
					<strong>Công ty:</strong> {orderDetails.companyName}
				</p>
				<p>
					<strong>Người đại diện:</strong> {orderDetails.nameRepresent}
				</p>
				<p>
					<strong>Đầu bếp:</strong> {orderDetails.nameHeadChef}
				</p>
				<p>
					<strong>Tài xế:</strong> {orderDetails.nameDriver}
				</p>
				<p>
					<strong>Ngày đặt hàng:</strong> {dayjs(orderDetails.orderDate).format('dddd, DD/MM/YYYY')}
				</p>
				<p>
					<strong>Tổng giá:</strong> {orderDetails.totalPrice} đ
				</p>
				<p>
					<strong>Trạng thái: </strong>
					{(() => {
						let color = '';
						let text = '';

						switch (orderDetails.status) {
							case 1:
								color = 'blue';
								text = 'Chờ xác nhận';
								break;
							case 2:
								color = 'green';
								text = 'Đã xác nhận';
								break;
							case 3:
								color = 'orange';
								text = 'Đang giao';
								break;
							case 4:
								color = 'purple';
								text = 'Đã giao';
								break;
							case 5:
								color = 'cyan';
								text = 'Đã nhận hàng';
								break;
							default:
								color = 'gray';
								text = 'Không xác định';
						}

						return <Tag color={color}>{text}</Tag>;
					})()}
				</p>
			</div>
			<Table
				dataSource={orderDetails.orderDetail}
				columns={columns}
				rowKey='id'
				pagination={false}
			/>
		</Modal>
	);
};

export default OrderDetailModal;
