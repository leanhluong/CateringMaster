'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Select, Tag, Modal, Pagination, DatePicker, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';

export interface ContactInfor {
	guestContactID: string;
	fullName: string;
	email: string;
	phoneNumber: number;
	address: string;
	title: string;
	content: string;
	isConfirm: boolean;
}

const ListGuestContact = () => {
	const [data, setData] = useState<any>();
	const [loading, setLoading] = useState(false);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
		IsConfirm: false,
	});

	const fetchCustomers = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_CONTACT}?TextSearch=${params.TextSearch}
                &PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}&IsConfirm=${params.IsConfirm}`,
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
		fetchCustomers();
	}, [params]);

	const confirmContact = async (guestContactID: string) => {
		try {
			await fetcher(
				`/api/GuestContact/ConfirmContract?GuestContactID=${guestContactID}`,
				{
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						guestContactID,
						isConfirm: true,
					}),
				},
				false,
			);
			fetchCustomers();
		} catch (error) {
			console.error('Error confirming contact:', error);
		}
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: 'fullName', dataIndex: 'fullName', key: 'fullName' },
		{ title: 'address', dataIndex: 'address', key: 'address' },
		{ title: 'phoneNumber', dataIndex: 'phoneNumber', key: 'phoneNumber' },
		{ title: 'title', dataIndex: 'title', key: 'title' },
		{
			title: 'Confirm',
			dataIndex: 'isConfirm',
			key: 'isConfirm',
			render: (isConfirm: boolean, record: ContactInfor) => {
				return isConfirm ? (
					<Tag color='green'>Đã liên hệ</Tag>
				) : (
					<Popconfirm
						title='Xác nhận '
						description='Bạn có chắc là đã liên hệ với khách hàng này'
						onConfirm={() => {
							//deleteCustomer(record.customerId);
							confirmContact(record.guestContactID);
						}}
						okText='Yes'
						cancelText='No'
					>
						<Button
							type='primary'
							//onClick={() => }
						>
							Liên hệ
						</Button>
					</Popconfirm>
				);
			},
		},
		{
			title: 'note',
			dataIndex: 'title',
			key: 'title',
			render: (title: string, record: ContactInfor) => {
				if (record.isConfirm === true) {
					return title;
				}
			},
		},
	];

	return (
		<>
			<div className='z-0 p-4'>
				<h2 className='my-5 text-center text-3xl font-semibold text-primary'>List Contact Of Gues</h2>
				<div className='mb-4 flex justify-between'>
					<div>
						<Input.Search
							placeholder='Tìm kiếm '
							enterButton
							onChange={(value) => {
								setParams((pre) => ({
									...pre,
									TextSearch: value.target.value,
								}));
							}}
							style={{ width: 200 }}
						/>
					</div>
					<div className='w-min'>
						<Select
							placeholder='Lọc theo trạng thái'
							style={{ width: 200 }}
							onChange={(value) => {
								setParams((prev) => ({
									...prev,
									IsConfirm: value,
								}));
							}}
							options={[
								{ value: '', label: 'Tất cả' },
								{ value: 'true', label: 'Đã liên hệ' },
								{ value: 'false', label: 'Chưa liên hệ' },
							]}
						/>
					</div>
				</div>

				<Table<any>
					columns={columns}
					dataSource={data?.object?.customers?.map((item: any, index: number) => {
						return {
							...item,
							index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
						};
					})}
					loading={loading}
					rowKey='id'
					pagination={false}
					size='small'
				/>
				<Pagination
					current={params.CurrentPage}
					pageSize={params.PageSize}
					total={data?.object?.Total}
					pageSizeOptions={['5', '10', '15', '20']}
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
		</>
	);
};
export default ListGuestContact;
