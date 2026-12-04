'use client';
import React, { useEffect, useState } from 'react';
import {
	Table,
	Input,
	Button,
	Space,
	Pagination,
	Popconfirm,
	message,
	Select,
	Modal,
	Tooltip,
	MenuProps,
	Dropdown,
} from 'antd';
import {
	EditOutlined,
	DeleteOutlined,
	PlusOutlined,
	EllipsisOutlined,
	SettingOutlined,
	UserOutlined,
	LockOutlined,
	FileTextOutlined,
	FileSyncOutlined,
	FileExcelOutlined,
} from '@ant-design/icons';
import CustomerModal from './components/CustomerModal';
import axiosInstance from '@/api/axiosInstance';
import EatModal from './components/EatModal';
import EditCustomerModal from './components/EditCustomerModal';
import ViewCustomerModal from './components/ViewCustomerModal';
import * as signalR from '@microsoft/signalr';
import { title } from 'process';
import fetcher from '@/api/fetcher';
import { getCookie } from 'cookies-next';

const { Option } = Select;

interface ListHeadChef {
	userID: string;
	fullName: string;
}

interface ListKey {
	codeValue: string;
	description: string;
	color: string;
}

const Customers = () => {
	const [data, setData] = useState({} as any);
	const [idCustomerEdit, setIdCustomerEdit] = useState();
	const [idEat, setIEat] = useState();
	const [isLoading, setLoading] = useState(true);
	const [modal, setModal] = useState(false);
	const [isModalVisible, setModalVisible] = useState(false);
	const [headChefs, setListHeadChefs] = useState<ListHeadChef[]>([]);
	const [key, setKey] = useState<ListKey[]>([]);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
		HeadChef: '',
	});

	const [isConfirmModalVisible, setConfirmModalVisible] = useState(false);
	const [isCancelModalVisible, setCancelModalVisible] = useState(false);
	const [cancelCustomer, setCancelCusInfor] = useState<any>();
	const [isEditModal, setIsEditModal] = useState(false);
	const [isViewModal, setIsViewModal] = useState(false);

	const [selectedHeadChef, setSelectedHeadChef] = useState<{ record: ListHeadChef; value: string } | null>(null);

	const handleHeadChefChange = (record: ListHeadChef, value: string) => {
		setSelectedHeadChef({ record, value });
		setConfirmModalVisible(true);
	};

	const confirmHeadChefChange = async () => {
		if (selectedHeadChef) {
			await assignHeadChef(selectedHeadChef.record, selectedHeadChef.value);
			setConfirmModalVisible(false);
			setSelectedHeadChef(null);
		}
	};

	const cancelHeadChefChange = () => {
		setConfirmModalVisible(false);
		setSelectedHeadChef(null);
	};

	const getListCustomer = async () => {
		try {
			const response = await axiosInstance.get('/Customer/ListCustomer', {
				params: params,
			});
			setData(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const deleteCustomer = async (id: any) => {
		try {
			const response = await fetcher(`/api/MealShift/CancelContract?CustomerID=${id}`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
			});

			if (response?.ok) {
				message.success('Xóa khách hàng thành công');
				getListCustomer();
			}
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const getSystemKey = async () => {
		try {
			const res = await axiosInstance.get<any, any>('Common/GetSystemKey', {
				params: {
					key: 'CONTRACT_STATUS',
				},
			});
			if (!!res?.isError) return;
			setKey(res?.data?.object);
		} finally {
			setLoading(false);
		}
	};

	const getListHeadChef = async () => {
		try {
			setLoading(true);
			const res = await axiosInstance.get<any, any>('User/GetListHeadChef', {});
			if (!!res?.isError) return;
			setListHeadChefs(res?.data?.object);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		getListHeadChef();
		getSystemKey();
		const connection = new signalR.HubConnectionBuilder()
			.withUrl(`${process.env.NEXT_PUBLIC_API_URL}/WebHub`)
			.configureLogging(signalR.LogLevel.Information)
			.build();

		const startConnection = async () => {
			try {
				await connection.start();
			} catch (err) {
				setTimeout(startConnection, 5000);
			}
		};
		connection.on('UpdateCustomer', () => {
			getListCustomer();
		});
		startConnection();
		return () => {
			connection.stop().then().catch();
		};
	}, []);

	const assignHeadChef = async (record: any, headChefID: string) => {
		try {
			setLoading(true);
			const res = await axiosInstance.put<any, any>(`Customer/AssignHeadChef`, {
				customerID: record.customerId,
				headChefID,
			});
			if (!!res?.isError) return;
			getListCustomer();
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		setLoading(true);
		getListCustomer();
		setLoading(false);
	}, [params, isModalVisible]);

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: 'Mã khách hàng', dataIndex: 'customerCode', key: 'customerCode' },
		{
			title: (
				<span>
					Tên công ty
					<br />
					<span style={{ color: '#888' }}>Địa chỉ</span>
				</span>),
			dataIndex: 'companyName',
			key: 'companyName',
			render: (companyName: string, record: any) => {
				const maxLength = 28;
				return <Tooltip title={(<>{companyName}<br />{record?.address}</>)} placement="right">
					<span>{companyName.length > maxLength ? `${companyName.slice(0, maxLength)}...` : companyName}</span>
					<br></br>
					<span style={{ color: '#888' }}>{record?.address?.length > maxLength ? `${record?.address.slice(0, maxLength)}...` : record?.address}</span>
				</Tooltip>
			},
		},
		{
			title: 'Người đại diện',
			key: 'representFullName',
			dataIndex: 'representFullName',
		},
		{
			title: 'Email',
			key: 'email',
			dataIndex: 'email',
		},
		{
			title: 'Bếp trưởng',
			dataIndex: 'headChefFullName',
			key: 'headChefFullName',
			render: (_: any, record: any) => {
				if (record.contractStatus === 3 || record.contractStatus === 2 || record.contractStatus === 6)
					return (
						<Select
							value={record?.headChefFullName}
							onChange={(value) => handleHeadChefChange(record, value)}
							style={{ width: '90%' }}
							placeholder='Vui lòng chọn bếp trưởng'
						>
							{headChefs.map((hed, idx) => (
								<Option
									key={idx}
									value={hed.userID}
								>
									{hed.fullName}
								</Option>
							))}
						</Select>
					);
			},
		},
		{
			title: 'Trạng thái hợp đồng',
			dataIndex: 'contractStatus',
			key: 'contractStatus',
			// width: 150,
			render: (status: string) => {
				const statusDescription = key.find((k) => k.codeValue === status)?.description || 'Không xác định';
				return (
					<span
						style={{
							display: 'inline-block',
							padding: '4px 8px',
							border: '1px solid #d9d9d9',
							borderRadius: '4px',
							backgroundColor: '#fafafa',
						}}
					>
						{statusDescription}
					</span>
				);
			},
		},
		{
			title: 'Hành động',
			dataIndex: 'contractStatus',
			key: 'action',
			render: (status: string, record: any) => {
				return (
					// <Dropdown
					// 	menu={{ 
					// 		items: items,
					// 		onClick: handleMenuClick 
					// 	}}
					// 	trigger={['click']}						
					// >
					// 	<Button icon={<EllipsisOutlined />} />
					// </Dropdown>


					<Space size='small'>
						<Tooltip title='Chỉnh sửa thông tin khách hàng'>
							<Button
								icon={<EditOutlined />}
								onClick={() => {
									setIdCustomerEdit(record.customerId);
									setModalVisible(true);
								}}
							/>

						</Tooltip>

						{(record.contractStatus === 3 || record.contractStatus === 2 || record.contractStatus === 6) && getCookie('roleType')?.toString() === '1' && (
							<Tooltip title='Chấm dứt hợp đồng'>
								<Button
									icon={<FileExcelOutlined />}
									onClick={() => {
										// deleteCustomer(record.customerId);
										setCancelModalVisible(true);
										setCancelCusInfor(record);
									}}
								/>
							</Tooltip>
						)}

						{record.contractStatus === 7 && getCookie('roleType')?.toString() === '1' && (
							<Tooltip title='Chỉnh sửa thông tin ca ăn'>
								<Button
									icon={<FileSyncOutlined />}
									onClick={() => {
										setIEat(record.eatId);
										setIdCustomerEdit(record.customerId);
										setIsEditModal(true);
									}}
								/>
							</Tooltip>
						)}

						{record.contractStatus !== -1 && record.contractStatus !== 7 && (
							<Tooltip title='Thông tin ca ăn'>
								<Button
									icon={<FileTextOutlined />}
									onClick={() => {
										setIEat(record.eatId);
										setIdCustomerEdit(record.customerId);
										setIsViewModal(true);
									}}
								/>
							</Tooltip>
						)}

						{(record.contractStatus === -1 || record.contractStatus === 4) && getCookie('roleType')?.toString() === '1' && (
							<Tooltip title='Thêm ca ăn mới'>
								<Button
									icon={<PlusOutlined />}
									onClick={() => {
										setIEat(record.eatId);
										setIdCustomerEdit(record.customerId);
										setModal(true);
									}}
								/>
							</Tooltip>
						)}
					</Space>
				);
			},
		},
	];

	return (
		<div className='mt-4 p-4'>
			<div className='mb-4 flex justify-between'>
				<Input.Search
					placeholder='Tìm kiếm người dùng'
					enterButton
					onChange={(value) => {
						setParams((pre) => ({
							...pre,
							TextSearch: value.target.value,
						}));
					}}
					style={{ width: 300 }}
				/>
				<div className='flex gap-6'>
					<Select
						placeholder='Lọc theo bếp trưởng'
						allowClear
						onChange={(value) => {
							setParams((pre) => ({ ...pre, HeadChef: value }));
						}}
						style={{ width: 200 }}
					>
						{headChefs.map((hed, idx) => (
							<Select.Option
								key={idx}
								value={hed.userID}
							>
								{hed.fullName}
							</Select.Option>
						))}
					</Select>
					{getCookie('roleType')?.toString() === '1' && <Button
						type='primary'
						icon={<PlusOutlined />}
						onClick={() => {
							setModalVisible(true);
						}}
					>
						Thêm khách hàng
					</Button>}
				</div>
			</div>
			<Table
				bordered
				columns={columns}
				loading={isLoading}
				dataSource={data?.customers?.map((item: any, index: number) => {
					return {
						...item,
						index: index + 1 + (params.CurrentPage - 1) * 10,
					};
				})}
				rowKey='id'
				pagination={false}
				size='small'
			/>
			<Pagination
				current={params.CurrentPage}
				pageSize={params.PageSize}
				total={data?.Total}
				showSizeChanger
				pageSizeOptions={['10', '15', '20']}
				onChange={(page, pageSize) =>
					setParams((prev) => ({
						...prev,
						CurrentPage: page,
						PageSize: pageSize,
					}))
				}
				style={{ marginTop: '16px' }}
			/>
			{isModalVisible && (
				<CustomerModal
					handleModalCancel={() => {
						setIdCustomerEdit(undefined);
						setModalVisible(false);
					}}
					id={idCustomerEdit}
				/>
			)}
			<Modal
				title='Xác nhận thay đổi bếp trưởng'
				open={isConfirmModalVisible}
				onOk={confirmHeadChefChange}
				onCancel={cancelHeadChefChange}
				okText='Đồng ý'
				cancelText='Hủy'
			>
				<p>Bạn có chắc chắn muốn thay đổi bếp trưởng này không?</p>
			</Modal>
			<Modal
				title='Xác nhận hủy hợp đồng của khách hàng'
				open={isCancelModalVisible}
				onOk={() => {setCancelModalVisible(false); deleteCustomer(cancelCustomer?.customerId);}}
				onCancel={() => {setCancelModalVisible(false); setCancelCusInfor(null)}}
				okText='Đồng ý'
				cancelText='Hủy'
			>
				<p>Bạn có chắc chắn muốn hủy hợp đồng của khách hàng:</p>
				<p> {cancelCustomer?.customerCode}-{cancelCustomer?.companyName}</p>
				<p>Lưu ý mọi đơn hàng của khách hàng trong những ngày kế tiếp sẽ bị hủy.</p>
				<p>Nếu chắc chắn hãy nhấn đồng ý</p>
			</Modal>
			{modal && idCustomerEdit && (
				<EatModal
					handleModalCancel={() => {
						setModal(false);
					}}
					open={modal}
					idCustomerEdit={idCustomerEdit}
					id={idEat}
					onFinish={() => {
						getListCustomer();
						setIdCustomerEdit(idCustomerEdit);
					}}
				/>
			)}

			<EditCustomerModal
				isVisible={isEditModal}
				onClose={() => { setIsEditModal(false); setIdCustomerEdit(undefined); }}
				onUpdate={() => getListCustomer()}
				idCustomerEdit={idCustomerEdit}
			/>

			<ViewCustomerModal
				isVisible={isViewModal}
				onClose={() => { setIsViewModal(false); setIdCustomerEdit(undefined); }}
				onUpdate={() => getListCustomer()}
				idCustomerEdit={idCustomerEdit}
			/>
		</div>
	);
};

export default Customers;
