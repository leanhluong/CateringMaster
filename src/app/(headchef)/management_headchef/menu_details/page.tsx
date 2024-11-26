'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, DatePicker, message, Input } from 'antd';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps, TableProps } from 'antd';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
dayjs.extend(isoWeek);

export interface FoodItem {
	foodId: number;
	name: string;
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
			});
		});
	});

	return result;
};

const menuDetail = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const customerId = searchParams.get('customerId');

	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [data, setData] = useState<any>();
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [startDate, setstartDate] = useState(dayjs().startOf('isoWeek'));

	const days = Array.from({ length: 6 }, (_, i) => startDate.add(i, 'day').format('DD/MM'));
	const customWeekStartEndFormat: DatePickerProps['format'] = (value) =>
		`${dayjs(value).startOf('isoWeek').format('DD-MM-YYYY')} ~ ${dayjs(value).endOf('isoWeek').format('DD-MM-YYYY')}`;

	const getMenuDetail = async () => {
		try {
			const startDate1 = startDate.format('YYYY-MM-DD');
			const response = await axiosInstance.get('/Menu/GetMenuDetail', {
				params: {
					CustomerID: customerId,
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
			const response = await axiosInstance.get<GroupMenuResponse>('/Menu/GetListMenuGroup', {
				params: {
					CustomerID: customerId,
				},
			});
			setGroupMenu(response?.data?.object);
		} catch (error) {}
	};

	useEffect(() => {
		getMenuDetail();
		getGroupMenu();
	}, [customerId, startDate]);

	const handleWeekChange: DatePickerProps['onChange'] = (date) => {
		if (date) {
			const newWeekStart = date.startOf('isoWeek');
			setstartDate(newWeekStart);
		}
	};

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
				// Tạo key duy nhất cho ô: `menuGroupID-day`
				const cellKey = `${record.menuGroupID}-${day}`;
				// Lấy danh sách món ăn từ `selectedMenu`
				const foods = selectedMenu[cellKey] || [];
				return (
					<div>
						{foods.length > 0 ? (
							<ul>
								{foods.map((food: FoodItem) => (
									<li key={food.foodId}>{food.name}</li>
								))}
							</ul>
						) : (
							'Không có món'
						)}
					</div>
				);
			},
			width: 200,
		})),
	];

	return (
		<div className='p-10'>
			<div className='mb-4 flex justify-between'>
				<Button
					onClick={() => router.push('/management_headchef/menu')}
					className='mb-4'
				>
					Trở về
				</Button>
			</div>
			<div className='mb-6'>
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
				{/* {menuNote && (
					<p>
						<strong>Ghi chú: </strong>
						{menuNote}
					</p>
				)} */}
			</div>
			<Form onFinish={handleSubmit}>
				<div className='mb-6 flex items-center justify-between'>
					<span className='text-2xl font-semibold'>Thực đơn</span>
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
				<div className='m-8 rounded-md text-white'>
					{data?.status !== 2 && (
						<div className='mt-8 text-center'>
							<Button
								type='primary'
								//onClick={handleEdit}
							>
								Edit Menu
							</Button>
						</div>
					)}
				</div>
			</Form>
		</div>
	);
};

export default menuDetail;
