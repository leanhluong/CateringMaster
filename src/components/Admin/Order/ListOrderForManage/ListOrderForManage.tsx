'use client';
import React, { useEffect, useState } from 'react';
import {
	Table,
	Input,
	Button,
	Space,
	Select,
	Tag,
	Modal,
	Pagination,
	DatePicker,
	Popconfirm,
	message,
	Card,
	Tooltip,
	Form,
} from 'antd';
import { CUSTOMER_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import OrderDetailModal from '../OrderDetail/OrderDetailManageModal';
import 'dayjs/locale/vi';
import axiosInstance from '@/api/axiosInstance';
import { Span } from 'next/dist/trace';
import { ListKey } from '@/components/Customer/ListOrder';
import '@/styles/globals.css';
import * as signalR from '@microsoft/signalr';
import OrderDetailsModal from '@/app/(customer)/customer/order/components/OrderDetailsModal';
import { CheckCircleFilled, CloseCircleFilled, InfoCircleFilled, PrinterFilled, ScheduleFilled } from '@ant-design/icons';
import OrderConfirmComplete from '@/app/(customer)/customer/order/components/OrderConfirmComplete';
import OrderCancelModal from '@/app/(customer)/customer/order/components/OrderCancelModal';
import { color } from 'chart.js/helpers';
dayjs.locale('vi');

export interface ListOrderForManage {
	orderID: string;
	orderDate: string;
	totalPrice: number;
	status: number;
	mealCateName: string;
	timeBegin: string;
	timeEnd: string;
	isCancel: boolean;
	companyName: string;
	customerAddress: string;
	customerEmail: string;
	customerPhoneNumber: string;
	hcName: string;
	hcPhone: string;
	hcMail: string;
	orderDetail: OrderDetail[];
}

export interface OrderDetail {
	menuOrderID: string;
	estimatedQuantity: number;
	price: number;
}

const ListOrderForManager = () => {
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
	const [isCancelOrderModalOpen, setCancelOrderModalOpen] = useState(false);
	const [orderID, setOrderDetail] = useState<string>();
	const [orderStatus, setStatus] = useState<ListKey[]>([]);
	const [data, setData] = useState<any>();
	const [order, setOrder] = useState<any>();
	const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
	const [loading, setLoading] = useState(false);
	const { RangePicker } = DatePicker;
	const [headChefs, setListHeadChefs] = useState<any>([]);
	const [listCustomers, setListCustomers] = useState<any>([]);
	const [listDrivers, setListDrivers] = useState<any>([]);

	const [params, setParams] = useState({
		CustomerID: '',
		HeadChefID: '',
		DriverID: '',
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
		StartDate: '',
		EndDate: '',
		status: '0',
		Type: '0',
	});

	const fetchData = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_MANAGER}?CustomerID=${params.CustomerID}&HeadChefID=${params.HeadChefID}
				&DriverID=${params.DriverID}&TextSearch=${params.TextSearch}&Type=${params.Type}&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
				&StartDate=${params.StartDate}&EndDate=${params.EndDate}&status=${params.status}`,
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

	const handleSubmit = (order: any) => {
		setOrder(order);
		setIsConfirmModalOpen(true);
	}

	const getSystemKey = async () => {
		try {
			const res = await axiosInstance.get<any, any>('Common/GetSystemKey', {
				params: {
					key: 'ORDER_STATUS',
				},
			});
			if (!!res?.isError) return;
			setStatus(res?.data?.object);
		} finally {
			setLoading(false);
		}
	};

	const handleChageStatus = async (orderId: string, status: number) => {
		try {
			const response = await fetcher(
				`/api/Order/ChangeStatus`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ orderID: orderId, status }),
				},
				false,
			);
			if (response.ok) {
				const result = await response.json();
				fetchData();
				message.success('Cập nhật trạng thái thành công');
			} else {
				message.error('Cập nhật trạng thái thất bại');
			}
		} catch (error) { }
	};

	const statusChange = async (orderID: string) => {
		try {
			const response = await fetcher(
				`/api/Order/ConfirmDelivered?orderID=${orderID}`,
				{
					method: 'POST',
				},
				false,
			);
			if (response.ok) {
				const result = await response.json();
				fetchData();
			} else {
			}
		} catch (error) { }
	};

	const fetchListHeadChef = async () => {
		try {
			setLoading(true);
			const res = await axiosInstance.get<any, any>('User/GetListHeadChef', {});
			if (!!res?.isError) return;
			setListHeadChefs(res?.data?.object);
		} finally {
			setLoading(false);
		}
	};

	const fetchListCustomer = async () => {
		try {
			const response = await fetcher(`/api/Customer/ListCustomer?IsActive=true&CurrentPage=1&PageSize=30`, {
				method: 'GET',
			});
			const result = await response.json();
			if (result.status === 0) {
				setListCustomers(result?.object?.customers);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	const fetchListDrive = async () => {
		try {
			const response = await fetcher('/api/Order/GetListDriver', { method: 'GET' });
			const result = await response.json();
			if (result.status === 0) {
				setListDrivers(result?.object);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	const handleDriverSelection = async (orderID: string, driverID: string) => {
		try {
			const response = await fetcher('/api/Order/AssignDriver', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ orderID, driverID }),
			});
			if (response.ok) {
				message.success('Đã chọn lái xe thành công');
				fetchData();
			} else {
				message.error('Chọn lái xe thất bại');
			}
		} catch (error) {
			console.error('Error assigning driver:', error);
		}
	};

	const handlePrint = async (orderID: string) => {
		try {
			// Gọi API để lấy nội dung HTML
			const response = await fetcher(`/api/Order/PrintDeliveryNote?OrderID=${orderID}`, { method: 'GET' });
			const result = await response.json();

			if (!result.isOk) {
				message.error(result?.object);
			}

			const htmlContent = await result?.object;
			const printFrame = document.createElement("iframe");
			printFrame.style.position = "absolute";
			printFrame.style.top = "-10000px"; // Ẩn iframe khỏi giao diện
			printFrame.style.left = "-10000px";

			// Gắn iframe vào DOM
			document.body.appendChild(printFrame);

			// Chèn nội dung vào iframe
			const doc = printFrame?.contentWindow?.document;
			doc?.open();
			doc?.write(`
            ${htmlContent}
      `);
			doc?.close();

			// Đợi nội dung iframe được tải xong và thực hiện lệnh in
			printFrame?.contentWindow?.focus();
			printFrame?.contentWindow?.print();

			// Xóa iframe sau khi in
			setTimeout(() => {
				document.body.removeChild(printFrame);
			}, 1000);

		} catch (error) {
			console.error("Lỗi khi lấy và in nội dung HTML:", error);
		}
	};

	useEffect(() => {
		getSystemKey();
		fetchData();
		fetchListHeadChef();
		fetchListCustomer();
		fetchListDrive();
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
		connection.on('UpdateListOrder', () => {
			fetchData();
		});
		startConnection();
		return () => {
			connection.stop().then().catch();
		};

	}, [params]);

	const handleShowDetails = (order: any) => {
		setOrderDetail(order.orderID);
		setIsDetailModalOpen(true);
	};

	const handleCancelOrder = (order: any) => {
		setOrder(order);
		setCancelOrderModalOpen(true);
	};

	const columns = [
		{ title: 'STT', dataIndex: 'index', key: 'index' },
		{
			title: 'Mã đơn hàng',
			dataIndex: 'orderCode',
			key: 'orderCode',
			render: (orderCode: string, record: any) => {
				return <span>{orderCode}{record?.type === 2 ? <Tooltip title='Đơn hàng đặc biệt'><InfoCircleFilled style={{color:'blue'}}/></Tooltip> : <></>}</span>;
			},
		},
		{
			title: (
				<span>
					Tên khách hàng
					<br />
					<span style={{ color: '#888' }}>Mã đơn hàng</span>
				</span>
			),
			dataIndex: 'companyName',
			key: 'companyName',
			render: (companyName: string, record: any) => {
				const maxLength = 30;
				return <Tooltip title={(<><div>{companyName}</div><div>{record?.address}</div></>)} placement="right">
					<span>{companyName.length > maxLength ? `${companyName.slice(0, maxLength)}...` : companyName}</span>
					<br></br>
					<span style={{ color: '#888' }}>{record?.address?.length > maxLength ? `${record?.address.slice(0, maxLength)}...` : record?.address}</span>
				</Tooltip>
			},
		},
		{
			title: (
				<span>
					Ngày giao
					<br />
					<span style={{ color: '#888' }}>Ca ăn</span>
				</span>
			),

			dataIndex: 'orderDate',
			key: 'orderDate',
			render: (orderDate: string, record: any) => {
				const maxLength = 30;
				const formattedDate = dayjs(orderDate).format('DD/MM/YYYY');
				return <span>
					<span>{formattedDate}</span>
					<br></br>
					<span style={{ color: '#888' }}>
						{record?.timeOrder ? dayjs(record?.timeOrder, "HH:mm:ss").format('HH[h]mm') :
							`${dayjs(record?.timeBegin, "HH:mm:ss").format('HH[h]mm')}-${dayjs(record?.timeEnd, "HH:mm:ss").format('HH[h]mm')}`}
					</span>
				</span>
			},
		},
		{
			title: 'Lái xe',
			dataIndex: 'driverName',
			key: 'driverName',
			render: (driverName: any, record: any) => {
				const maxLength = 13;
				return record?.status !== 2 && record?.status !== 8 && record?.status !== 7 && record?.status !== 6 ?
					<Select
						allowClear
						placeholder='Chọn lái xe'
						className='w-full'
						value={driverName}
						options={listDrivers.map((listDrive: any) => ({ label: listDrive.fullName, value: listDrive.userID }))}
						onChange={(driverID) => handleDriverSelection(record.orderID, driverID)}
					/> :
					<span>
						<span>{driverName?.length > maxLength ? `${driverName.slice(0, maxLength)}...` : driverName}</span>
						<br></br>
						<span style={{ color: '#888' }}>{record?.driverPhone}</span>
					</span>
			},
		},
		{
			title: 'Đầu bếp',
			dataIndex: 'hcName',
			key: 'hcName',
			render: (hcName: string, record: any) => {
				const maxLength = 13;
				return <span>
					<span>{hcName?.length > maxLength ? `${hcName.slice(0, maxLength)}...` : hcName}</span>
					<br></br>
					<span style={{ color: '#888' }}>{record?.hcPhone}</span>
				</span>
			},
		},
		{
			title: 'Số lượng suất ăn',
			dataIndex: 'orderDetail',
			key: 'orderDetail',
			render: (orderDetail: any[]) =>
				orderDetail?.map((item, idx) => (
					<div key={idx}>
						<span>{item?.mealName ? item?.mealName : 'Suất ăn'} {item.price?.toLocaleString()}VNĐ</span>
						<br></br>
						<span>Số lượng: {item.estimatedQuantity} suất</span>
						<br></br>
						<span>Số lượng thực tế: {item.actualQuantity ? `${item.actualQuantity} suất` : ''}</span>
						{orderDetail?.length > 1 && idx !== orderDetail?.length - 1 && (
							<hr className='mr-4 mt-2 border-t border-gray-300' />
						)}
					</div>
				)),
		},
		{
			title: 'Trạng Thái',
			dataIndex: 'status',
			key: 'status',
			render: (status: number, record: any) => {
				const statusDescription = orderStatus.find((k) => k.codeValue === status)?.description || 'Không xác định';
				const color = orderStatus.find((k) => k.codeValue === status)?.color || 'gray'
				return <Tag color={color}>{statusDescription}</Tag>
			},
		},
		{
			title: '',
			dataIndex: 'status',
			key: 'status',
			render: (_: number, record: any) => {
				return <div className='flex'>
					<div>
						<Tooltip title='Chi tiết đơn hàng' style={{ height: 100 }}>
							<Button type='link' icon={<InfoCircleFilled style={{ fontSize: '26px' }} />}
								onClick={() => handleShowDetails(record)}>
							</Button>
						</Tooltip>
					</div>
					{record.status === 1 && (
						<>
							<Popconfirm
								title='Xác nhận đơn hàng'
								description='Bạn có chắc chắn muốn xác nhận đơn hàng'
								onConfirm={() => {
									statusChange(record.orderID);
								}}
								okText='Có'
								cancelText='Không'
							>
								<Tooltip title='Xác nhận đơn hàng' style={{ height: 100 }}>
									<CheckCircleFilled style={{ fontSize: '26px', color: '#00FF00' }} />
								</Tooltip>
							</Popconfirm>
							<div >
								<Tooltip title='Hủy đơn hàng' style={{ height: 100 }}>
									<Button type='link' icon={<CloseCircleFilled style={{ fontSize: '26px', color: 'red' }} />}
										onClick={() => handleCancelOrder(record)}>
									</Button>
								</Tooltip>
							</div>
						</>
					)}
					{record?.status === 7 && (
						<div >
							<Tooltip title='Xác nhận hoàn thành đơn hàng' style={{ height: 100 }}>
								<Button type='link' icon={<ScheduleFilled style={{ fontSize: '26px', color: '#ff7f27' }} />}
									onClick={() => handleSubmit(record)}>
								</Button>
							</Tooltip>
						</div>
					)}
					{record?.status !== 8 && record?.status !== 2 && (
						<div >
							<Tooltip title='In Phiếu giao hàng' style={{ height: 100 }}>
								<Button type='link' icon={<PrinterFilled style={{ fontSize: '26px', color: '#000' }} />}
									onClick={() => handlePrint(record.orderID)}>
								</Button>
							</Tooltip>
						</div>
					)}
				</div>
			},
		},
	];

	return (
		<>
			<div className='z-0 flex min-h-screen flex-col p-4'>
				<h2 className='my-5 text-center text-2xl font-semibold text-primary'>Danh sách đơn hàng</h2>
				<div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-3'>
					{/* <Card className='shadow-lg'>
						<div className='flex items-center gap-4'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100'>
								<i className='text-2xl text-yellow-500'>&#x1F6CD;</i>
							</div>
							<div>
								<p className='text-xl font-semibold'>{data?.object?.Total}</p>
								<p className='text-gray-500'>Orders</p>
							</div>
						</div>
					</Card> */}
					{/* <Card className='shadow-lg'>
						<div className='flex items-center gap-4'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100'>
								<i className='text-2xl text-blue-500'>&#x1F4E6;</i>
							</div>
							<div>
								<p className='text-xl font-semibold'>56</p>
								<p className='text-gray-500'>Total Pending</p>
							</div>
						</div>
					</Card>
					<Card className='shadow-lg'>
						<div className='flex items-center gap-4'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100'>
								<i className='text-2xl text-green-500'>&#x1F69A;</i>
							</div>
							<div>
								<p className='text-xl font-semibold'>26</p>
								<p className='text-gray-500'>Total Dispatch</p>
							</div>
						</div>
					</Card> */}
				</div>
				<div className='mb-2 flex flex-col gap-4 border-b-2 pb-4'>
					<div className='flex items-center justify-between gap-4 pr-20'>
						<Space>
							{[
								{ label: 'Tất cả', value: '0' },
								{ label: 'Chờ xác nhận', value: '1' },
								{ label: 'Đã xác nhận', value: '3' },
								{ label: 'Đang chuẩn bị', value: '4' },
								{ label: 'Chờ giao', value: '5' },
								{ label: 'Đang giao', value: '6' },
								{ label: 'Đã giao', value: '7' },
								{ label: 'Đã nhận hàng', value: '8' },
							].map((status) => (
								<Button
									key={status.value}
									type={params.status === status.value ? 'primary' : 'default'}
									onClick={() =>
										setParams((prev) => ({
											...prev,
											status: status.value,
										}))
									}
								>
									{status.label}
								</Button>
							))}
						</Space>
						<RangePicker
							onChange={(dates) => {
								if (dates) {
									const [start, end] = dates;
									setParams((prev) => ({
										...prev,
										StartDate: start ? dayjs(start).format('YYYY-MM-DD') : '',
										EndDate: end ? dayjs(end).format('YYYY-MM-DD') : '',
									}));
								} else {
									setParams((prev) => ({
										...prev,
										StartDate: '',
										EndDate: '',
									}));
								}
							}}
							value={[params.StartDate ? dayjs(params.StartDate) : null, params.EndDate ? dayjs(params.EndDate) : null]}
							format='DD/MM/YYYY'
							className='w-72'
						/>
					</div>
				</div>
				<div className='mb-6 flex flex-wrap items-center gap-4 border-b-2 p-4'>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Công ty'
						className='w-64'
						options={listCustomers.map((listCustomers: any) => ({
							label: listCustomers.companyName,
							value: listCustomers.customerId,
						}))}
						onChange={(value) => setParams({ ...params, CustomerID: value ? value : '' })}
					/>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Đầu Bếp'
						className='w-60'
						options={headChefs.map((headChefs: any) => ({ label: headChefs.fullName, value: headChefs.userID }))}
						onChange={(value) => setParams({ ...params, HeadChefID: value ? value : '' })}
					/>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Lái Xe'
						className='w-60'
						options={listDrivers.map((listDrive: any) => ({ label: listDrive.fullName, value: listDrive.userID }))}
						onChange={(value) => setParams({ ...params, DriverID: value ? value : '' })}
					/>
					<Select
						showSearch
						allowClear
						placeholder='Lọc Theo Loại Đơn Hàng'
						className='w-30'
						options={[{value: 1, label: 'Đơn hàng mặc định'}, {value: 2, label: 'Đơn hàng đặc biệt'}]}
						onChange={(value) => setParams({ ...params, Type: value ? value : 0 })}
					/>
					<div className='ml-auto flex items-center gap-2'>
						<Input.Search
							placeholder='Tìm kiếm đơn hàng'
							enterButton
							onChange={(value) =>
								setParams((prev) => ({
									...prev,
									TextSearch: value.target.value,
								}))
							}
							className='w-72'
						/>
					</div>
				</div>
				<div className='flex-1'>
					<Table<any>
						columns={columns}
						dataSource={data?.object?.Order.map((item: any, index: number) => {
							return {
								...item,
								index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
							};
						})}
						bordered
						loading={loading}
						rowKey='id'
						pagination={false}
						size='small'
					/>
				</div>
				<div className='flex flex-grow justify-center'>
					<Pagination
						current={params.CurrentPage}
						pageSize={params.PageSize}
						total={data?.object?.Total}
						pageSizeOptions={['10', '15', '20']}
						showSizeChanger
						onChange={(page, pageSize) =>
							setParams((prev) => ({
								...prev,
								CurrentPage: page,
								PageSize: pageSize,
							}))
						}
						style={{ marginTop: '16px', alignSelf: 'center' }}
					/>
				</div>
			</div>

			<OrderDetailsModal
				isVisible={isDetailModalOpen}
				onClose={() => setIsDetailModalOpen(false)}
				orderID={orderID}
			/>
			<OrderCancelModal
				open={isCancelOrderModalOpen}
				onClose={() => { setCancelOrderModalOpen(false); fetchData(); }}
				order={order}
			/>
			{
				!!isConfirmModalOpen &&
				<OrderConfirmComplete
					open={isConfirmModalOpen}
					onClose={() => { setIsConfirmModalOpen(false); fetchData(); }}
					order={order}
				/>
			}
		</>
	);
};
export default ListOrderForManager;
