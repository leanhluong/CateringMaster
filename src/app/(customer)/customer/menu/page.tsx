'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, DatePicker, message, Input, InputNumber, Modal, Tooltip } from 'antd';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps, TableProps } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
import { getCookie } from 'cookies-next';
import fetcher from '@/api/fetcher';
import NoteModal from './components/NoteModal';
import * as signalR from '@microsoft/signalr';
import { ExclamationCircleOutlined, FileDoneOutlined } from '@ant-design/icons';
dayjs.extend(isoWeek);

export interface FoodItem {
	foodId: number;
	name: string;
	menuItemID: string;
	notes?: string;
	oldDishList?: string;
}

export interface GroupMenu {
	menuGroupID: string;
	menuGroupName: string;
}

export interface GroupMenuResponse {
	object?: GroupMenu[];
}

const convertDataDetail = (rawData: any) => {
	const result: { [key: string]: FoodItem[] } = {};

	rawData?.ListMenu?.forEach((menu: any) => {
		const menuDate = dayjs(menu.menuDate).format('DD/MM');
		const shift = menu.menuGroupID;
		const key = `${shift}-${menuDate}`;
		if (!result[key]) {
			result[key] = [];
		}
		menu.menuItems.forEach((food: any) => {
			result[key].push({
				foodId: food.dishId,
				name: food.dishName,
				menuItemID: food.menuItemID,
				notes: food.notes,
				oldDishList: food.oldDishList,
			});
		});
	});

	return result;
};

const FoodSelectorTable = () => {
	const customerId = getCookie('customerID')?.toString() ?? '';

	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [data, setData] = useState<any>();
	const [ExistNotes, setExistNotes] = useState(false);
	const [isWarming, setIsWarming] = useState(false);
	const [isWarmingCancel, setIsWarmingCancel] = useState(false);
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [startDate, setstartDate] = useState(dayjs().startOf('isoWeek'));
	const days = Array.from({ length: 6 }, (_, i) => startDate.add(i, 'day').format('DD/MM'));

	const customWeekStartEndFormat: DatePickerProps['format'] = (value) =>
		`${dayjs(value).startOf('isoWeek').format('DD-MM-YYYY')} ~ ${dayjs(value).endOf('isoWeek').format('DD-MM-YYYY')}`;
	const [selectedFoodId, setSelectedFoodId] = useState<any | null>(null);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [note, setNote] = useState('');

	const getMenuDetail = async () => {
		try {
			const startDate1 = startDate.format('YYYY-MM-DD');
			const response = await axiosInstance.get('/Menu/GetMenuWeekDetailForCustomer', {
				params: {
					StartDate: startDate1,
				},
			});
			const menuData = response?.data?.object?.WeeklyMenu;
			setData(menuData || null);
			setExistNotes(response?.data?.object?.ExistNotes);
			setSelectedMenu(convertDataDetail(response?.data?.object));
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const getGroupMenu = async () => {
		try {
			const id = await getCookie('customerID');

			const response = await axiosInstance.get<GroupMenuResponse>('/Menu/GetListMenuGroup', {
				params: {
					CustomerID: id,
				},
			});
			// const response = await fetcher(
			// 	`api/Menu/GetListMenuGroup?CustomerID=${customerId}`,
			// 	{ method: 'GET' },
			// 	false,
			// );
			// const result = await response.json();
			setGroupMenu(response?.data?.object);
		} catch (error) { }
	};

	const confirmMenu = async () => {
		try {
			const responseData = await fetcher(
				`/api/Menu/ConfirmMenu`,
				{
					method: 'POST',
					body: JSON.stringify({
						weeklyMenuID: data.weeklyMenuID,
					}),
				},
				false,
			);
			if (responseData?.ok) {
				getMenuDetail();
				message.success('Cảm ơn, bạn đã xác nhận menu tuần này thành công');
			} else {
				message.error('Xác nhận thất bại');
			}
		} catch (error) { }
	};
	const cancelMenu = async () => {
		try {
			const payload = { weeklyMenuID: data?.weeklyMenuID, notes: note };
			await fetcher('/api/Menu/CancelMenu', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			getMenuDetail();
			message.success('Thực đơn đã được từ chối !');
		} catch (error) {
			message.error('Từ chối thực đơn thất bại. Vui lòng thử lại.');
		}
	};

	useEffect(() => {
		getMenuDetail();
		getGroupMenu();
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
		connection.on('SaveWeekMenu', (userID) => {
			if (getCookie('userID')?.toString() === userID)
				getMenuDetail();
		});
		startConnection();
		return () => {
			connection.stop().then().catch();
		};

	}, [startDate, customerId]);

	const handleWeekChange: DatePickerProps['onChange'] = (date) => {
		if (date) {
			const newWeekStart = date.startOf('isoWeek');
			setstartDate(newWeekStart);
		}
	};

	const handleFoodClick = (food: FoodItem) => {
		setSelectedFoodId(food);
		setIsModalVisible(true);
	};

	const handleSubmit = () => { };

	const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'menuGroupName',
			key: 'menuGroupName',
			width: 200,
		},
		...days.map((day, index) => ({
			title: `${dayNames[index]} (${day})`,
			key: day,
			render: (_: any, record: GroupMenu) => {
				const cellKey = `${record.menuGroupID}-${day}`;
				const foods = selectedMenu[cellKey] || [];
				return (
					<div>
						{foods.length > 0 ? (
							<ul>
								{foods.map((food: FoodItem) => (
									<div key={food.foodId} className='group mb-2 flex flex-col'
										onClick={() => data.status === 1 ? handleFoodClick(food) : null}
										style={{ cursor: 'pointer' }}>
										<div className='group flex items-center space-x-2'>
											<span className='font-semibold'>{food.name}</span>
											<div className='relative flex items-center'>
												{food.notes && (
													<Tooltip title={food.notes}>
														<ExclamationCircleOutlined style={{ color: 'red' }} className='mr-1' />
													</Tooltip>
												)}
												{food?.oldDishList && (
													<Tooltip title={(<>
														{food?.oldDishList?.split('</br>').map((line, index) => (
															<div key={index}>{line}</div>
														))} </>)}>
														<FileDoneOutlined style={{ color: 'blue' }} />
													</Tooltip>
												)}
											</div>
										</div>
										<hr className='mt-1 border-t border-gray-300' />
									</div>
								))}
							</ul>
						) : (
							''
						)}
					</div>
				);
			},
			width: 200,
		})),
	];

	return (
		<div className='p-10'>
			<Form onFinish={handleSubmit}>
				<div className='mb-6 flex items-center justify-between'>
					<strong className='text-2xl font-semibold'>Thực đơn</strong>
					<div className='mr-auto pl-10 text-xl'>
						<p>
							<span>Trạng thái: </span>
							{data ? (
								<>
									{data.status === 1 && <span className='text-blue-500'>Đang chờ xác nhận</span>}
									{data.status === 3 && <span className='text-green-500'>Đã xác nhận</span>}
									{data.status === 2 && <span className='text-red-500'>Từ chối</span>}
								</>
							) : (
								<span className='text-red-500'>Menu này chưa được tạo</span>
							)}
						</p>
					</div>
					<DatePicker
						defaultValue={dayjs()}
						format={customWeekStartEndFormat}
						onChange={handleWeekChange}
						picker='week'
						className='w-56'
					/>
				</div>
				<div className='mb-4 flex items-center'>
					<Table<GroupMenu>
						columns={columns}
						dataSource={groupMenu}
						pagination={false}
						bordered
						className='mb-6 w-full'
					/>
				</div>
				<div className='flex gap-10'>
					<Input.TextArea
						name='note'
						placeholder='Ghi chú'
						disabled={data?.status !== 1}
						onChange={(e) => setNote(e.target.value)}
						rows={4}
						style={{ width: '100%' }}
					/>
					<div>
						{data?.status === 1 && (
							<div>
								<div className='m-8 rounded-md text-white'>
									<Button
										type='primary'
										htmlType='submit'
										onClick={() => !ExistNotes ? confirmMenu() : setIsWarming(true)}
									>
										Đồng ý Menu
									</Button>
								</div>
								<div className='m-8 rounded-md text-white'>
									<Button
										type="primary" danger
										htmlType='submit'
										onClick={() => !ExistNotes && (!note || note.trim() === '') ? setIsWarmingCancel(true) : cancelMenu()}
									>
										Từ chối Menu
									</Button>
								</div>
							</div>
						)}
					</div>
				</div>
				<NoteModal
					visible={isModalVisible}
					onClose={() => setIsModalVisible(false)}
					food={selectedFoodId}
					onSave={() => {
						setIsModalVisible(false);
						getMenuDetail();
					}}
				/>
				<Modal title={`Cảnh báo`}
					open={isWarming}
					onClose={() => setIsWarming(false)}
					onOk={() => { setIsWarming(false); confirmMenu() }}
					onCancel={() => setIsWarming(false)}
				>
					<p>Có món ăn bạn đã thêm ghi chú những chưa được sửa đổi</p>
					<p>Nếu bạn đồng ý thì ghi chú sẽ bị xóa</p>
					<p>Bạn có muốn xác nhận không?</p>
				</Modal>
				<Modal title={`Cảnh báo`}
					open={isWarmingCancel}
					onClose={() => setIsWarmingCancel(false)}
					footer={
						<Button type="primary" onClick={() => { setIsWarmingCancel(false) }}>
							OK
						</Button>
					}
				>
					<p>Hãy để lại ghi chú để đầu bếp có thể chỉnh sửa thực đơn cho hợp lý</p>
				</Modal>
			</Form>
		</div>
	);
};

export default FoodSelectorTable;
