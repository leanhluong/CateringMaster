'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, DatePicker, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps, TableProps } from 'antd';
import FoodSelectorModal from '../components/FoodSelectorModal';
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

const transformData = (data: any, customerId: any): any => {
	const menu = Object.entries(data).map(([key, items]: any) => {
		const date = key.split('-').at(-1);
		const menuGroupID = key.split('-').slice(0, -1).join('-');

		const formattedDate = new Date(`2024-${date.split('/').reverse().join('-')}`).toISOString();

		return {
			menuGroupID: menuGroupID,
			menuDate: formattedDate,
			menuItems: items.map((item: FoodItem) => item.foodId),
		};
	});

	return {
		customerID: customerId,
		menu,
	};
};

const convertDataDetail = (rawData: any) => {
	const result: { [key: string]: FoodItem[] } = {};
	rawData.Menu.forEach((menu: any) => {
		const menuDate = new Date(menu.menuDate);
		const dayMonth = `${menuDate.getDate()}/${menuDate.getMonth() + 1}`;

		menu.foods.forEach((food: any) => {
			const key = `${menu.shift}-${dayMonth}`;
			if (!result[key]) {
				result[key] = [];
			}
			result[key].push({
				foodId: food.foodId,
				name: food.name,
			});
		});
	});

	return result;
};

const FoodSelectorTable = () => {
	const router = useRouter();
	const { id } = useParams();

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedCell, setSelectedCell] = useState<SelectedCell>({
		shift: '',
		day: '',
	});
	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [foodList, setFoodList] = useState<FoodItem[]>([]);
	const [filteredFoods, setFilteredFoods] = useState<FoodItem[]>(foodList);
	const [searchText, setSearchText] = useState('');
	const [weekStart, setWeekStart] = useState(dayjs().startOf('isoWeek'));
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [messageApi, contextHolder] = message.useMessage();


	const days = Array.from({ length: 6 }, (_, i) => weekStart.add(i, 'day').format('DD/MM'));
	//const isLast = weekStart.add(7, 'day');

	const weekFormat = 'DD-MM-YYYY';
	const customWeekStartEndFormat: DatePickerProps['format'] = (value) =>
		`${dayjs(value).startOf('isoWeek').format(weekFormat)} ~ ${dayjs(value).endOf('isoWeek').format(weekFormat)}`;

	const fetchDataMenu = async () => {
		try {
			const response = await axiosInstance.get('/Menu/GetListMenuItem', {});
			setFoodList(response?.data?.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const getMenuDetail = async () => {
		try {
			const startDate = weekStart.format('YYYY-MM-DD');
			const endDate = weekStart.add(6, 'day').format('YYYY-MM-DD');
			const response = await axiosInstance.get('/Menu/GetMenuDetail', {
				params: {
					CustomerID: id,
					StartDate: startDate,
					EndDate: endDate,
				},
			});
			setSelectedMenu(convertDataDetail(response?.data?.object));
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const getGroupMenu = async () => {
		try {
			const response = await axiosInstance.get<GroupMenuResponse>('/Menu/GetListMenuGroup', {
				params: {
					CustomerID: id,
				},
			});
			setGroupMenu(response?.data?.object);
		} catch (error) {}
	};

	const createMenu = async (data: any) => {
		try {
			const response = await axiosInstance.post('/Menu/CreateMenu', data);
			if (response?.data?.statusCode === 200) {
				message.success('Thêm thực đơn thành công!');
				router.push('/management_headchef/menu');
			}
		} catch (error) {
			console.error('Lỗi:', error);
			message.error('Có lỗi xảy ra khi thêm thực đơn!');
		}
	};

	useEffect(() => {
		fetchDataMenu();
		getMenuDetail();
		getGroupMenu();
	}, []);

	const handleWeekChange: DatePickerProps['onChange'] = (date) => {
		if (date) {
			const newWeekStart = date.startOf('isoWeek');
			setWeekStart(newWeekStart);
		}
	};

	const handleShowFoodList = (shift: string, day: string) => {
		setSelectedCell({ shift, day });
		setSearchText('');
		setFilteredFoods(foodList);
		setIsModalOpen(true);
	};

	const handleSelectFood = (food: FoodItem) => {
		const cellKey = `${selectedCell.shift}-${selectedCell.day}`;
		setSelectedMenu((prev: any) => ({
			...prev,
			[cellKey]: prev[cellKey] ? [...prev[cellKey], food] : [food],
		}));
		setIsModalOpen(false);
		setSearchText('');
	};

	const handleSearchFood = (value: string) => {
		setSearchText(value);
		setFilteredFoods(foodList.filter((food) => food.name.toLowerCase().includes(value.toLowerCase())));
	};

	const handleAddNewFood = (foodName: string) => {
		if (foodName.trim()) {
			const newFood: FoodItem = {
				foodId: foodList.length + 1,
				name: foodName,
			};
			setFoodList((prev) => [...prev, newFood]);
			setFilteredFoods((prev) => [...prev, newFood]);
			handleSelectFood(newFood);
			setSearchText('');
		} else {
			message.error('Tên món ăn không được để trống!');
		}
	};

	const handleSubmit = () => {
		const transformedData = transformData(selectedMenu, id);
		createMenu(transformedData);
	};
	// const handleSubmit = async () => {
	// 	const transformedData = transformData(selectedMenu, id); // `id` là customerID
	// 	try {
	// 		await createMenu(transformedData); // Gửi dữ liệu qua API
	// 		setSelectedMenu({}); // Reset selectedMenu về trạng thái ban đầu
	// 		message.success('Thực đơn đã được gửi và dữ liệu đã xoá!');
	// 	} catch (error) {
	// 		console.error('Error:', error);
	// 		message.error('Có lỗi xảy ra khi gửi thực đơn!');
	// 	}
	// };
	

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
				//const foodName = selectedMenu[cellKey]?.name;
				return (
					<div>
						{foods.map((food: FoodItem, i: number) => (
							<p
								key={i}
								onClick={() => {
									setSelectedMenu((prev: any) => {
										return {
											...prev,
											[cellKey]: prev[cellKey].filter((item: any) => item.foodId !== food.foodId),
										};
									});
								}}
								className='cursor-pointer hover:text-blue-500'
							>
								{food.name}
							</p>
						))}
						<Button
							className='mt-2'
							icon={<PlusOutlined />}
							onClick={() => handleShowFoodList(record.menuGroupID, day)}
						>
							Thêm món
						</Button>
					</div>
				);
				// return foodName ? (
				//     <p
				//       className="hover:text-blue-500 cursor-pointer"
				//       onClick={() => handleShowFoodList(record.shift, day)}
				//     >
				//       {foodName}
				//     </p>
				//   ) : (
				//     <Button
				//       icon={<PlusOutlined />}
				//       onClick={() => handleShowFoodList(record.shift, day)}
				//     >
				//       Chọn món
				//     </Button>
				//   );
			},
			width: 200,
		})),
	];

	return (
		<div className='p-4'>
			<div className='mb-4 flex justify-between'>
				<Button
					onClick={() => router.back()}
					className='mb-4'
				>
					Trở về
				</Button>
			</div>
			<Form onFinish={handleSubmit}>
				<div className='mb-6 flex items-center justify-between'>
					<span className='text-2xl font-semibold'>Thực đơn</span>
					<DatePicker
						defaultValue={dayjs()}
						format={customWeekStartEndFormat}
						picker='week'
						onChange={handleWeekChange}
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
				<FoodSelectorModal
					isOpen={isModalOpen}
					foodList={filteredFoods}
					searchText={searchText}
					onCancel={() => setIsModalOpen(false)}
					onSearch={handleSearchFood}
					onSelectFood={handleSelectFood}
					onAddFood={handleAddNewFood}
				/>
				<div className='mt-6 flex justify-end'>
					<Button
						type='primary'
						htmlType='submit'
						className='rounded-md bg-blue-500 px-6 py-2 text-white'
					>
						Gửi
					</Button>
				</div>
			</Form>
		</div>
	);
};

export default FoodSelectorTable;
