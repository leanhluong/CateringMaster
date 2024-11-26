import React from 'react';
import { Modal, Table, Tag } from 'antd';
import dayjs from 'dayjs';
import { ListOrderForManage } from '../ListOrderForManage';

interface OrderDetailModalProps {
	isModalVisible: boolean;
	handleModalCancel: () => void;
	orderDetails: ListOrderForManage | undefined;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
	isModalVisible,
	handleModalCancel,
	orderDetails,
}) => {
	if (!orderDetails) return null;

	const columns = [
		{
			title: 'Xuất ăn giá',
			dataIndex: 'price',
			key: 'price',
			render: (price: number) => `${price.toLocaleString()} đ`, 
		},
		{
			title: 'Số lượng dự kiến',
			dataIndex: 'estimatedQuantity',
			key: 'estimatedQuantity',
		},
		{
			title: 'Số lượng thực tế',
			dataIndex: '123',
			key: '123',
		},
		{
			title: 'Tổng giá tiền',
			dataIndex: '123',
			key: '123',
		}
	];

	return (
		<Modal
			title={`Chi tiết đơn hàng: ${orderDetails.orderID}`}
			open={isModalVisible}
			onCancel={handleModalCancel}
			footer={null}
			width={800}
			height={1000}
		>
			<div className='mb-4'>
				<p>
					<strong>Công ty:</strong> {orderDetails.companyName}
				</p>
				<p>
					<strong>Địa chỉ khách hàng:</strong> {orderDetails.customerAddress}
				</p>
				<p>
					<strong>Email khách hàng:</strong> {orderDetails.customerEmail}
				</p>
				<p>
					<strong>Đầu bếp:</strong> {orderDetails.hcName} - {orderDetails.hcPhone}
				</p>
				<p>
					<strong>Ngày đặt hàng:</strong>{' '}
					{dayjs(orderDetails.orderDate).format('dddd, DD/MM/YYYY')}
				</p>
				<p>
					<strong>Ca ăn:</strong> {orderDetails.mealCateName} 
				</p>
				<p>
					<strong>Thời gian:</strong>{' '}
					{`${orderDetails.timeBegin} - ${orderDetails.timeEnd}`}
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
				rowKey='menuOrderID' 
				pagination={false}
			/>
		</Modal>
	);
};

export default OrderDetailModal;
