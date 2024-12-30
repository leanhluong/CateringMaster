import React, { useEffect, useState } from 'react';
import { Modal, Table, Steps, Tag } from 'antd';
import { OrderListForUser } from '@/components/Customer/ListOrder';
import dayjs from 'dayjs';
import fetcher from '@/api/fetcher';

export interface ListKey {
	codeValue: number;
	description: string;
	color: string;
}

interface OrderDetailsModalProps {
	isVisible: boolean;
	onClose: () => void;
	orderID: string | undefined;
}


const OrderDetailsModal = ({ isVisible, onClose, orderID }: OrderDetailsModalProps) => {
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [orderStatus, setStatus] = useState<ListKey[]>([]);
	const statusDescription = orderStatus.find((k) => k.codeValue === data?.status)?.description || 'Không xác định';
	const color = orderStatus.find((k) => k.codeValue === data?.status)?.color || 'gray';

	const fetchData = async () => {
		try {
			const response = await fetcher(
				`/api/Order/GetDetailOrder?OrderID=${orderID}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result?.object);
			console.log(result);
		} catch (error) {
			console.error('Error', error);
		} finally {
			setLoading(false);
		}
	};
	const getSystemKey = async () => {
		try {
			const response = await fetcher('/api/Common/GetSystemKey?key=ORDER_STATUS',
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setStatus(result?.object);
		} finally {
			setLoading(false);
		}
	};
	useEffect(() => {
		getSystemKey();
		if (isVisible) {
			fetchData();
		}
	}, [orderID]);

	const columns = [
		{
			title: 'Suất ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
			render: (mealCateName: string, data: any) => {
				return <div className='mx-5'>
					<span>{mealCateName}</span>
					<br></br>
					<span className='ml-3' style={{ color: '#888' }}>{data?.price?.toLocaleString("vi-VN")} VNĐ</span>
				</div>;
			},
		},
		{
			title: 'Menu',
			dataIndex: 'menuItems',
			key: 'menuItems',
			width: '400px',
			render: (menuItems: any) => (
				<ul className='px-4'>
					{menuItems.map((menuItem: any) => (
						<li
							className='border-b-2'
							key={menuItem.dishName}
						>
							<span className='pl-6'>{menuItem.dishName}</span>
						</li>
					))}
				</ul>
			),
		},
		{
			title: 'Số lượng dự tính',
			dataIndex: 'estimatedQuantity',
			key: 'estimatedQuantity',
			width: '150px',
			render: (estimatedQuantity: string) => (
				<span className='pl-6'>{estimatedQuantity}</span>
			),
		},
		{
			title: 'Số lượng thực tế',
			dataIndex: 'actualQuantity',
			key: 'actualQuantity',
			width: '150px',
			render: (actualQuantity: string) => (
				<span className='pl-6'>{actualQuantity}</span>
			),
		},
		// {
		// 	title: 'Tổng tiền',
		// 	dataIndex: 'subtotal',
		// 	key: 'subtotal',
		// },
	];

	return (
		<Modal
			title={`Thông tin đơn hàng`}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			width={1000}
		>

			<div className='grid grid-cols-1 gap-4 bg-white p-6 lg:grid-cols-3'>
				<div className='rounded-md border shadow-sm'>
					<h3 className='mb-3 text-pretty pl-4 pt-4 text-base font-semibold'>Chi tiết đơn hàng :</h3>
					<hr className='mb-2 border-t border-gray-300' />
					<p className='ml-4 text-base font-medium'>Mã đơn hàng</p>
					<p className='mb-2 ml-4'>
						<span>{data?.orderCode}</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Ngày nhận hàng</p>
					<p className='mb-2 ml-4'>
						<span>{dayjs(data?.orderDate).format('DD/MM/YYYY')}</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Thời gian</p>
					<p className='mb-2 ml-4'>
						<span>
							{data?.timeOrder ? dayjs(data?.timeOrder, "HH:mm:ss").format('HH[h]mm') :
								`${dayjs(data?.timeBegin, "HH:mm:ss").format('HH[h]mm')}-${dayjs(data?.timeEnd, "HH:mm:ss").format('HH[h]mm')}`}
						</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Trạng thái đơn hàng</p>
					<p className='mb-2 ml-4'>
						<span><Tag color={color}>{statusDescription}</Tag></span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Tổng tiền</p>
					<p className='mb-2 ml-4'>
						<span>{data?.totalPrice.toLocaleString("vi-VN")} VNĐ</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
				</div>
				<div className='rounded-md border shadow-sm'>
					<h3 className='mb-3 text-pretty pl-4 pt-4 text-base font-semibold'>Người nhận hàng</h3>
					<hr className='mb-2 border-t border-gray-300' />
					<p className='ml-4 text-base font-medium'>Khách hàng</p>
					<p className='mb-2 ml-4'>
						<span>{data?.companyName}</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Tên người đại diện</p>
					<p className='mb-2 ml-4'>
						<span className='pl-1'>{data?.representName} </span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Địa chỉ</p>
					<p className='mb-2 ml-4'>
						<span className='pl-1'>{data?.address}</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Email</p>
					<p className='mb-2 ml-4'>
						<span className='pl-1'>{data?.email}</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
					<p className='ml-4 text-base font-medium'>Số điện thoại</p>
					<p className='mb-2 ml-4'>
						<span className='pl-1'>{data?.phoneNumber}</span>
						<hr className='mr-4 mt-2 border-t border-gray-300' />
					</p>
				</div>
				<div className='rounded-md'>
					<div className='rounded-md border shadow-sm mb-4'>
						<h3 className='mb-3 text-pretty pl-4 pt-3 text-base font-semibold'>Người vận chuyển</h3>
						<hr className='mb-2 border-t border-gray-300' />
						<p className='ml-4 text-base font-medium'>Họ và tên</p>
						<p className='mb-2'>
							<span className='ml-12'>{data?.driverName}</span>
							<hr className='mx-4 mt-2 border-t border-gray-300' />
						</p>
						<p className='mb-2 ml-4'>
							<span className='font-medium text-base'>Gmail:</span>   {data?.driverMail}
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						</p>
						<p className='mb-2 ml-4'>
							<span className='font-medium text-base'>Số điện thoại:</span>   {data?.driverPhone}
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						</p>
					</div>
					<div className='rounded-md border shadow-sm'>
						<h3 className='mb-3 text-pretty pl-4 pt-3 text-base font-semibold'>Đầu bếp phụ trách</h3>
						<hr className='mb-2 border-t border-gray-300' />
						<p className='ml-4 text-base font-medium'>Họ và tên</p>
						<p className='mb-2'>
							<span className='ml-12'>{data?.hcName}</span>
							<hr className='mx-4 mt-2 border-t border-gray-300' />
						</p>
						<p className='mb-2 ml-4'>
							<span className='font-medium text-base'>Gmail:</span>   {data?.hcMail}
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						</p>
						<p className='mb-2 ml-4'>
							<span className='font-medium text-base'>Số điện thoại:</span>   {data?.hcPhone}
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						</p>
					</div>
				</div>
			</div>
			{/* <div className='mb-6'>
				<Steps
					current={2}
					className='custom-steps'
				>
					<Steps.Step title='Order received' />
					<Steps.Step title='Processing' />
					<Steps.Step title='On the way' />
					<Steps.Step title='Delivered' />
				</Steps>
			</div> */}
			<Table
				columns={columns}
				dataSource={data?.menuOrders}
				loading={loading}
				rowKey={(record: any) => record.menuOrderID}
				pagination={false}
				bordered
				size='middle'
				className='rounded-lg shadow-sm'
			/>
		</Modal>
	);
};

export default OrderDetailsModal;
