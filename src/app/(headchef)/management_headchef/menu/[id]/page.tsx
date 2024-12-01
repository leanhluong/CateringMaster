'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, DatePicker, message, Dropdown } from 'antd';
import { CloudFilled, EditOutlined, ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps, MenuProps, TableProps } from 'antd';
import FoodSelectorModal from '../components/FoodSelectorModal';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
import RiceSelectorModal from '../components/RiceSelectorModal';
import NoodleSoupsModal from '../components/NoodleSoupsModal';
import clsx from 'clsx';
import CheckableTag from 'antd/es/tag/CheckableTag';
import EditMenuModal from '../components/EditMenuModal';
import fetcher from '@/api/fetcher';
dayjs.extend(isoWeek);

export interface FoodItem {
	foodId: number;
	name: string;
	menuItemID: string;
	notes?: string;
}

interface SelectedCell {
	shift: string;
	day: string;
}

export interface GroupMenu {
	menuGroupID: string;
	menuGroupName: string;
	menuID: string;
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
	const router = useRouter();

	const { id } = useParams();
	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [selectedMenuID, setSelectedMenuID] = useState<any>({});
	const [isRiceSelectModal, setIsRiceSelectModal] = useState(false);
	const [isNoodleSoupsModal, setIsNoodleSoupsModal] = useState(false);
	const [isEditMenuModal, setIsEditMenuModal] = useState(false);
	const [weekStart, setWeekStart] = useState(dayjs().startOf('isoWeek'));
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [data, setData] = useState<any>();
	const [modals, setModals] = useState({
		rice: false,
		noodleSoups: false,
		editMenu: false,
	});
	const [selectedMenuDetails, setSelectedMenuDetails] = useState({
		menuGroupID: '',
		menuDate: '',
	});
	const [menuIDs, setMenuIDs] = useState<any>({});

	const days = Array.from({ length: 5 }, (_, i) => weekStart.add(i, 'day').format('DD/MM'));
	//const isLast = weekStart.add(7, 'day');

	const customWeekStartEndFormat: DatePickerProps['format'] = (value) =>
		`${dayjs(value).startOf('isoWeek').format('DD-MM-YYYY')} ~ ${dayjs(value).endOf('isoWeek').format('DD-MM-YYYY')}`;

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

	const getMenuDetail = async () => {
		try {
			const startDate = weekStart.format('YYYY-MM-DD');
			const response = await axiosInstance.get('/Menu/GetMenuWeekDetail', {
				params: {
					CustomerID: id,
					StartDate: startDate,
				},
			});
			const menuData = response?.data?.object?.WeeklyMenu;
			setData(menuData || null);
			setSelectedMenu(convertDataDetail(response?.data?.object));
			const menuList = response?.data?.object?.ListMenu;
			setSelectedMenuID(response?.data?.object?.ListMenu);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const createMenu = async () => {
		try {
			const payload = {
				customerID: id,
				date: weekStart.format('YYYY-MM-DD'),
			};
			const response = await fetcher('/api/Menu/SaveWeeklyMenu', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});
			//const response = await axiosInstance.post('/Menu/SaveWeeklyMenu', data);
			// if (response?.ok) {
			// 	message.success('Thêm thực đơn thành công!');
			// 	router.push('/management_headchef/menu');
			// } else {
			// 	message.error( 'Menu đã được tạo');
			// }
		} catch (error) {
			console.error('Lỗi:', error);
			message.error('Có lỗi xảy ra khi thêm thực đơn!');
		}
	};

	useEffect(() => {
		getGroupMenu();
		getMenuDetail();
	}, [id, weekStart, menuIDs, isRiceSelectModal, isEditMenuModal, isNoodleSoupsModal, selectedMenuDetails]);

	const handleWeekChange: DatePickerProps['onChange'] = (date) => {
		if (date) {
			const newWeekStart = date.startOf('isoWeek');
			setWeekStart(newWeekStart);
		}
	};

	const handleMenuClick = ({ key }: any, menuGroupID: string, menuDate: string) => {
		setSelectedMenuDetails({ menuGroupID, menuDate });
		if (key === '1') {
			setIsRiceSelectModal(true);
		} else if (key === '2') {
			setIsNoodleSoupsModal(true);
		}
	};
	const handleSubmit = () => {
		createMenu();
	};
	const items: MenuProps['items'] = [
		{ key: '1', label: 'Cơm xuất' },
		{ type: 'divider' },
		{ key: '2', label: 'Món nước' },
	];
	const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'];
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
			render: (_: any, record: any) => {
				const cellKey = `${record.menuGroupID}-${day}`;
				const foods = selectedMenu[cellKey] || [];
				const menuID = Array.isArray(selectedMenuID)
					? selectedMenuID.find(
							(m: any) => m.menuGroupID === record.menuGroupID && dayjs(m.menuDate).format('DD/MM') === day,
						)?.menuID
					: null;
				return (
					<div>
						{foods.length > 0 ? (
							<ul>
								<div className='flex items-center justify-center'>
									<div>
										{foods.map((food: FoodItem) => (
											<div
												key={food.foodId}
												className='group mb-2 flex flex-col'
											>
												<div className='flex items-center space-x-2'>
													<span className='font-semibold'>{food.name}</span>
													{food.notes && (
														<div className='relative flex items-center'>
															<ExclamationCircleOutlined style={{ color: 'red' }} />
															<span className='absolute ml-4 mt-2 hidden rounded-lg bg-gray-400 p-2 text-xs text-white shadow-lg group-hover:block'>
																{food.notes}
															</span>
														</div>
													)}
												</div>
												<hr className='mt-1 border-t border-gray-300' />
											</div>
										))}
									</div>

									<div className='ml-12'>
										{data?.status !== 2 && (
											<Button
												icon={<EditOutlined />}
												onClick={() => {
													setIsEditMenuModal(true);
													setMenuIDs(menuID);
												}}
											></Button>
										)}
									</div>
								</div>

								{/* {menuID && <li>Menu ID: {menuID}</li>} */}
							</ul>
						) : (
							<Dropdown
								menu={{
									items,
									onClick: (menu) => {
										handleMenuClick(menu, record.menuGroupID, dayjs(day, 'DD/MM').add(12, 'hour').toISOString());
									},
								}}
								trigger={['click']}
							>
								<a>
									<PlusOutlined /> Tạo thực đơn
								</a>
							</Dropdown>
						)}
					</div>
				);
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
				<div className='mt-6 gap-10 flex justify-between'>
					<div className='flex items-center gap-10 '>
						<p className='text-3xl font-bold text-blue-500'>Ghi chú thực đơn tuần:</p>
						<p className='text-xl '>{data?.notes}</p>
					</div>
					{data?.status !== 2 && (
						<Button
							type='primary'
							htmlType='submit'
							className='rounded-md bg-blue-500 px-6 py-2 text-white'
						>
							Gửi
						</Button>
					)}
				</div>
				<RiceSelectorModal
					isVisible={isRiceSelectModal}
					onClose={() => setIsRiceSelectModal(false)}
					onUpdate={() => getMenuDetail()}
					customerID={id}
					menuGroupID={selectedMenuDetails.menuGroupID}
					menuDate={selectedMenuDetails.menuDate}
				/>
				<EditMenuModal
					isVisible={isEditMenuModal}
					onClose={() => setIsEditMenuModal(false)}
					onUpdate={() => getMenuDetail()}
					menuGroupID={selectedMenuDetails.menuGroupID}
					menuID={menuIDs}
					menuDate={selectedMenuDetails.menuDate}
				/>
				<NoodleSoupsModal
					isVisible={isNoodleSoupsModal}
					onClose={() => setIsNoodleSoupsModal(false)}
					onUpdate={() => getMenuDetail()}
					customerID={id}
					menuGroupID={selectedMenuDetails.menuGroupID}
					menuDate={selectedMenuDetails.menuDate}
				/>
			</Form>
		</div>
	);
};

export default FoodSelectorTable;
