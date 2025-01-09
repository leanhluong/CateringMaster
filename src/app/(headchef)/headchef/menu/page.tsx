'use client';
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Select, Form, Modal, Tag, Tooltip } from 'antd';
import { EyeOutlined, PlusOutlined, EditOutlined, SettingOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';
import ContractMealModal from './components/AddContractMeal';
import * as signalR from '@microsoft/signalr';
import { getCookie } from 'cookies-next';

const Menu = () => {
	const [data, setData] = useState({} as any);
	const [idCustomerEdit, setIdCustomerEdit] = useState();
	const [idContractMeal, setIdContractMeal] = useState();
	const [modal, setModal] = useState(false);
	const [isLoading, setLoading] = useState(true);
	const router = useRouter();
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
	});
	const fetchData = async () => {
		try {
			const response = await axiosInstance.get('/Menu/GetListCustomerByHeadChef', {
				params: params,
			});
			setData(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	useEffect(() => {
		setLoading(true);
		fetchData();
		setLoading(false);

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
		connection.on('UpdateListCusForHC', (userID) => {
			if (getCookie('userID')?.toString() === userID)
				fetchData();
		});
		startConnection();
		return () => {
			connection.stop().then().catch();
		};
	}, [params]);

	const startOfWeek = dayjs().startOf('week').format('DD/MM');
	const endOfWeek = dayjs().endOf('week').format('DD/MM/YYYY');

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{ title: 'Mã khách hàng', dataIndex: 'customerCode', key: 'customerCode' },
		{ title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
		{
			title: (<span>
				Email
				<br />
				<span style={{ color: '#888' }}>Số điện thoại</span>
			</span>),
			dataIndex: 'email', key: 'email',
			render: (email: string, data: any) => {
				const maxLength = 30;
				return <span>
					<span>{email}</span>
					<br></br>
					<span style={{ color: '#888' }}>{data?.phoneNumber}</span>
				</span>
			},
		},
		{
			title: 'Tuần',
			dataIndex: 'fromDate',
			key: 'fromDate',
			render: (fromDate: string, data: any) => {
				return (
					<span>
						{dayjs(fromDate).format('DD/MM')} - {dayjs(data.toDate).format('DD/MM/YYYY')}
					</span>
				);
			},
		},
		{
			title: `Trạng thái thực đơn`,
			dataIndex: 'weeklyMenuStatus',
			key: 'weeklyMenuStatus',
			render: (status: number, data: any) => {
				let color = '';
				let text = '';
				switch (status) {
					case -1:
						color = 'red';
						text = 'Chưa tạo menu';
						break;
					case 1:
						if (data.isDraft) {
							color = '#ff4000';
							text = 'Đang tạo';
						} else {
							color = 'blue';
							text = 'Chờ xác nhận';
						}
						break;
					case 3:
						color = 'green';
						text = 'Đã xác nhận';
						break;
					case 2:
						color = 'red';
						text = 'Đã từ chối';
						break;
					default:
						color = 'gray';
						text = 'Không xác định';
				}
				return <Tag color={color}>{text}</Tag>;
			},
		},
		{
			title: 'Hành động',
			key: 'action',
			render: (text: any, record: any) => {
				let buttonText = '';
				switch (record.weeklyMenuStatus) {
					case -1:
						buttonText = 'Tạo thực đơn';
						break;
					case 1:
						if (data.isDraft) {
							buttonText = 'Sửa thực đơn';
						} else {
							buttonText = 'Xem thực đơn';
						}
						buttonText = 'Sửa thực đơn';
						break;
					case 3:
						buttonText = 'Xem thực đơn';
						break;
					case 2:
						buttonText = 'Sửa thực đơn';
						break;
					default:
						buttonText = 'Không xác định';
				}
				return (
					<Space size='middle'>
						<Tooltip title={buttonText}>
							<Button
								icon={
									record.weeklyMenuStatus === -1 ? (
										<PlusOutlined />
									) : record.weeklyMenuStatus === 3 ? (
										<EyeOutlined />
									) : (
										<EditOutlined />
									)
								}
								onClick={() => {
									router.push(`/headchef/menu/${record.customerID}/${dayjs(record?.fromDate).format('DDMMYY')}`);
								}}
								type='primary'
							>
								
							</Button>
						</Tooltip>
						<Tooltip title='Cấu hình loại thực đơn'>
							<Button
								icon={<SettingOutlined />}
								onClick={() => {
									setIdContractMeal(record.eatId);
									setIdCustomerEdit(record.customerID);
									setModal(true);
								}}
							/>
						</Tooltip>
					</Space>
				);
			},
		},
	];

	return (
		<div className='p-4'>
			<h1 className='mb-4 font-semibold uppercase'>Quản lý thực đơn tuần của khách hàng</h1>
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
			</div>
			<Table
				columns={columns}
				loading={isLoading}
				bordered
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
			{modal && (
				<ContractMealModal
					handleModalCancel={() => {
						setModal(false);
					}}
					open={modal}
					idCustomerEdit={idCustomerEdit}
					id={idContractMeal}
					onFinish={() => {
						fetchData();
					}}
				/>
			)}
		</div>
	);
};

export default Menu;
