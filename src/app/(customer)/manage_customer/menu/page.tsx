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
import { ExclamationCircleOutlined } from '@ant-design/icons';
dayjs.extend(isoWeek);

export interface FoodItem {
	foodId: number;
	name: string;
	menuItemID: string;
	notes?: string;
}

export interface GroupMenu {
	menuGroupID: string;
	menuGroupName: string;
}

export interface GroupMenuResponse {
	object?: GroupMenu[];
}

const convertDataDetail = (rawData: any) => {
	// Kết quả đầu ra, tổ chức theo `shift-day`
	const result: { [key: string]: FoodItem[] } = {};

	// Duyệt qua từng thực đơn trong dữ liệu API trả về
	rawData?.ListMenu?.forEach((menu: any) => {
		// Chuyển đổi `menuDate` sang định dạng ngày/tháng
		const menuDate = dayjs(menu.menuDate).format('DD/MM');
		const shift = menu.menuGroupID; // Sử dụng `menuGroupID` làm ca ăn

		// Tạo key duy nhất cho từng ô: `shift-day`
		const key = `${shift}-${menuDate}`;

		// Kiểm tra và khởi tạo mảng món ăn nếu chưa tồn tại
		if (!result[key]) {
			result[key] = [];
		}

		// Thêm các món ăn (`menuItems`) vào key tương ứng
		menu.menuItems.forEach((food: any) => {
			result[key].push({
				foodId: food.dishId,
				name: food.dishName,
				menuItemID: food.menuItemID,
				notes: food.notes,
			});
		});
	});

	return result;
};

const FoodSelectorTable = () => {
	const customerId = getCookie('customerID')?.toString() ?? '';

	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [data, setData] = useState<any>();
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [startDate, setstartDate] = useState(dayjs().startOf('isoWeek'));

	const days = Array.from({ length: 6 }, (_, i) => startDate.add(i, 'day').format('DD/MM'));
	const customWeekStartEndFormat: DatePickerProps['format'] = (value) =>
		`${dayjs(value).startOf('isoWeek').format('DD-MM-YYYY')} ~ ${dayjs(value).endOf('isoWeek').format('DD-MM-YYYY')}`;
	const [form] = Form.useForm();
	const [selectedFoodId, setSelectedFoodId] = useState<any | null>(null);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [menuItemID, setMenuItemID] = useState('');
	const [note, setNote] = useState('');
	const [statusConfirm, setStatusConfirm] = useState(false);


	const getMenuDetail = async () => {
		try {
			const startDate1 = startDate.format('YYYY-MM-DD');
			const response = await axiosInstance.get('/Menu/GetMenuWeekDetailForCustomer', {
				params: {
					//CustomerID: customerId,
					StartDate: startDate1,
				},
			});
			const menuData = response?.data?.object?.WeeklyMenu;
			setData(menuData || null);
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
		} catch (error) {}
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
		} catch (error) {}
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
		setMenuItemID(food.menuItemID);
	};
	// const handleClick = (foodId: number) => {
	// 	if (selectedFoodId === foodId) {
	// 		setSelectedFoodId(null);
	// 	} else {
	// 		setSelectedFoodId(foodId);
	// 	}
	// };
	const handleSubmit = () => {};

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
									<li
										key={food.foodId}
										onClick={() => handleFoodClick(food)}
										style={{ cursor: 'pointer' }}
									>
										<div className='group flex items-center space-x-2'>
											<span className='font-semibold'>{food.name}</span>
											{food.notes && (
												<div className='relative flex items-center'>
													<ExclamationCircleOutlined style={{color: "red"}} />

													<span className='ml-4 absolute mt-2 hidden rounded-lg bg-gray-400 p-2 text-xs text-white shadow-lg group-hover:block'>
														{food.notes}
													</span>
												</div>
											)}
										</div>
									</li>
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
									{data.status === 2 && <span className='text-green-500'>Đã xác nhận</span>}
									{data.status === 3 && <span className='text-red-500'>Từ chối</span>}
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
										onClick={() => confirmMenu()}
									>
										Đồng ý Menu
									</Button>
								</div>
								<div className='m-8 rounded-md text-white'>
									<Button
										type='primary'
										htmlType='submit'
										onClick={() => cancelMenu()}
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
			</Form>
		</div>
	);
};

export default FoodSelectorTable;
