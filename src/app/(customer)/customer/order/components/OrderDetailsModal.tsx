import React from 'react';
import { Modal, Table, Steps } from 'antd';
import { OrderListForUser } from '@/components/Customer/ListOrder';
import dayjs from 'dayjs';

interface OrderDetailsModalProps {
	isVisible: boolean;
	onClose: () => void;
	orderDetailss: OrderListForUser | undefined;
}

const OrderDetailsModal = ({ isVisible, onClose, orderDetailss }: OrderDetailsModalProps) => {
	const orderDetails = {
		orderId: '#9F36CA',
		date: '23 tháng 9 năm 2023',
		products: 3,
		billing: {
			name: 'Jaylon Calzoni',
			address: '2123 Đường Parker, Allentown, New Mexico 123456',
			email: 'jaylon.calzoni@mail.com',
			phone: '(123) 456-7890',
		},
		shipping: {
			name: 'Ryan Westervelt',
			address: '2123 Đường Parker, Allentown, New Mexico 123456',
			email: 'ryanwestenvelt@mail.com',
			phone: '(123) 456-7890',
		},
		payment: {
			subtotal: '365,00 đô la',
			discount: '20%',
			shipping: 'Miễn phí',
			total: '84,00 đô la',
		},
		progress: 3,
		items: [
			{ dish: 'Pizza Ý', price: '79 đô la', quantity: 'x16', subtotal: '1264 đô la' },
			{ dish: 'Burger chay', price: '488 đô la', quantity: 'x20', subtotal: '9760 đô la' },
			{ dish: 'Mì Ý', price: '23 đô la', quantity: 'x10', subtotal: '230 đô la' },
		],
	};

	const columns = [
		{
			title: 'xuất ăn',
			dataIndex: 'dish',
			key: 'dish',
		},
		{
			title: 'Menu',
			dataIndex: 'price',
			key: 'price',
		},
		{
			title: 'Số lượng dự tính',
			dataIndex: 'quantity',
			key: 'quantity',
		},
		{
			title: 'Số lượng thực tế',
			dataIndex: 'subtotal',
			key: 'subtotal',
		},
		{
			title: 'Tổng tiền',
			dataIndex: 'subtotal',
			key: 'subtotal',
		},
	];

	return (
		<Modal
			title={`Đơn hàng:  ${orderDetailss?.orderID} - ${dayjs(orderDetailss?.orderDate).format('dddd, DD/MM/YYYY')}`}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			width={1000}
		>
			<div className='grid grid-cols-1 gap-4 bg-white p-6 lg:grid-cols-3'>
				<div className='rounded-md border shadow-sm'>
					<h3 className='mb-3 text-pretty pl-4 pt-4 text-base font-semibold'>Người nhận hàng</h3>
					<hr className='mb-2 border-t border-gray-300' />
					<p className='ml-4 text-base font-medium'>Công ty</p>
					<p className='mb-4 ml-4'>Anh Lương</p>
					<p className='ml-4 text-base font-medium'>Địa chỉ</p>
					<p className='mb-4 ml-4'>Hà Nội</p>
					<p className='ml-4 text-base font-medium'>Số điện thoại</p>
					<p className='ml-4'>01234</p>
				</div>
				<div className='rounded-md border shadow-sm'>
					<h3 className='mb-3 text-pretty pl-4 pt-4 text-base font-semibold'>Người vận chuyển</h3>
					<hr className='mb-2 border-t border-gray-300' />
					<p className='ml-4 text-base font-medium'>Họ và tên</p>
					<p className='mb-4 ml-4'>{orderDetailss?.hcName}</p>
					<p className='ml-4 text-base font-medium'>Gmail</p>
					<p className='mb-4 ml-4'>{orderDetailss?.hcMail}</p>
					<p className='ml-4 text-base font-medium'>Số điện thoại</p>
					<p className='ml-4'>{orderDetailss?.hcPhone}</p>
				</div>
				<div className='rounded-md border shadow-sm'>
					<h3 className='mb-3 text-pretty pl-4 pt-4 text-base font-semibold'>Chi tiết đơn hàng :</h3>
					<hr className='mb-2 border-t border-gray-300' />
					<p className='my-4'>
						<span className='m-4 font-semibold'>Order ID :</span>
						<hr className='mx-4 my-4 border-t border-gray-300' />
					</p>
					<p className='my-4'>
						<span className='m-4 font-semibold'>Order Date :</span>
						<hr className='mx-4 my-4 border-t border-gray-300' />
					</p>
					<p className='my-4'>
						<span className='m-4 font-semibold'>Ca ăn :</span>
						<hr className='mx-4 my-4 border-t border-gray-300' />
					</p>
					<p className='m-4 mt-3 text-lg font-bold'>
						<span>Total :</span>
					</p>
				</div>
			</div>
			<div className='mb-6'>
				<Steps
					current={orderDetailss?.status}
					className='custom-steps'
				>
					<Steps.Step title='Order received' />
					<Steps.Step title='Processing' />
					<Steps.Step title='On the way' />
					<Steps.Step title='Delivered' />
				</Steps>
			</div>
			<Table
				dataSource={orderDetails.items}
				columns={columns}
				pagination={false}
				rowKey={(record) => record.dish}
			/>
		</Modal>
	);
};

export default OrderDetailsModal;
