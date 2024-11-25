'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, DatePicker, message, Input } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps, TableProps } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
dayjs.extend(isoWeek);

export interface FoodItem {
	foodId: number;
	name: string;
}

interface SelectedCell {
	shift: string;
	day: string;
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

const FoodSelectorTable = () => {
	const { id } = useParams();

	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [startDate, setstartDate] = useState(dayjs().startOf('isoWeek'));

	const days = Array.from({ length: 6 }, (_, i) => startDate.add(i, 'day').format('DD/MM'));

	const getMenuDetail = async () => {
		try {
			const startDate1 = startDate.format('YYYY-MM-DD');
			const endDate = startDate.add(6, 'day').format('YYYY-MM-DD');
			const response = await axiosInstance.get('/Menu/GetMenuDetail', {
				params: {
					CustomerID: '165531d1-a7e2-438a-b595-7af9a9aecd3b',
					StartDate: startDate1,
					EndDate: endDate,
				},
			});
			setSelectedMenu(convertDataDetail(response?.data?.object));
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	console.log('setSelectedMenu', selectedMenu);

	const getGroupMenu = async () => {
		try {
			const response = await axiosInstance.get<GroupMenuResponse>('/Menu/GetListMenuGroup', {
				params: {
					CustomerID: '165531d1-a7e2-438a-b595-7af9a9aecd3b',
					//CustomerID: id,
				},
			});
			setGroupMenu(response?.data?.object);
		} catch (error) {}
	};

	useEffect(() => {
		getMenuDetail();
		getGroupMenu();
	}, []);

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
			<Form onFinish={handleSubmit}>
				<div className='mb-6 flex items-center justify-between'>
					<span className='text-2xl font-semibold'>Thực đơn</span>
					<DatePicker
						defaultValue={dayjs()}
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
						onChange={() => {}}
						rows={2}
						style={{ width: '100%' }}
					/>
					<div >
						<div className='rounded-md m-8 text-white'>
							<Button
								type='primary'
								htmlType='submit'
							>
								Đồng ý Menu
							</Button>
						</div>
						<div className='rounded-md m-8 text-white'>
							<Button
								type='primary'
								htmlType='submit'
							>
								Từ chối Menu
							</Button>
						</div>
					</div>
				</div>
			</Form>
		</div>
	);
};

export default FoodSelectorTable;
