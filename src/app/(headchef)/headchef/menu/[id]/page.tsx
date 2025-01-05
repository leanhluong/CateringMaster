'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, DatePicker, message, Dropdown, Tooltip } from 'antd';
import { EditOutlined, ExclamationCircleOutlined, FileDoneOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps, MenuProps } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
import RiceSelectorModal from '../components/RiceSelectorModal';
import EditMenuModal from '../components/EditMenuModal';
import fetcher from '@/api/fetcher';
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
	menuID: string;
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
		const menuDate = dayjs(menu.menuDate).format('DD/MM/YYYY');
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
				oldDishList: food.oldDishList,
			});
		});
	});

	return result;
};

const FoodSelectorTable = () => {
	const router = useRouter();
	const { id } = useParams();
	const { date } = useParams<{ date: string }>();

	const [selectedMenu, setSelectedMenu] = useState<any>({});
	const [selectedMenuID, setSelectedMenuID] = useState<any>({});
	const [isRiceSelectModal, setIsRiceSelectModal] = useState(false);
	const [isEditMenuModal, setIsEditMenuModal] = useState(false);
	const [groupMenu, setGroupMenu] = useState<GroupMenu[]>();
	const [data, setData] = useState<any>();

	const [weekStart, setWeekStart] = useState(() => {
		const defaultDate = dayjs();
		return dayjs(date, 'DDMMYY').isValid() ? dayjs(date, 'DDMMYY').startOf('isoWeek') : defaultDate.startOf('isoWeek');
	});

	const [selectedMenuDetails, setSelectedMenuDetails] = useState({
		menuGroupID: '',
		menuDate: '',
		menuCateID: '',
	});
	const [menuIDs, setMenuIDs] = useState<any>({});
	const [menuItems, setMenuItems] = useState<MenuProps['items']>([]);

	const days = Array.from({ length: 6 }, (_, i) => weekStart.add(i, 'day').format('DD/MM/YYYY'));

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
		} catch (error) { }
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
			if (response?.ok) {
				getMenuDetail();
				message.success('Thêm thực đơn thành công!');
				router.push('/headchef/menu');
			} else {
				message.error('Menu đã được tạo');
			}
		} catch (error) {
			console.error('Lỗi:', error);
			message.error('Có lỗi xảy ra khi thêm thực đơn!');
		}
	};
	const handleSubmit = () => {
		createMenu();
	};

	useEffect(() => {
		getGroupMenu();
		getMenuDetail();
	}, [weekStart, menuIDs]);

	const handleWeekChange: DatePickerProps['onChange'] = (date) => {
		if (date) {
			const newWeekStart = date.startOf('isoWeek');
			setWeekStart(newWeekStart);
		}
	};

	const handleMenuClick = ({ key }: any, menuGroupID: string, menuDate: string) => {
		setSelectedMenuDetails({ menuGroupID, menuDate, menuCateID: key });
		setIsRiceSelectModal(true);
	};

	const GetListMenuCateByCustomer = async (MenuGroupID: string) => {
		try {
			const response = await fetcher(
				`/api/Menu/GetListMenuCateByCustomer?CustomerID=${id}&MenuGroupID=${MenuGroupID}`,
				{
					method: 'GET',
				},
			);
			const result = await response.json();

			if (result?.isOk && Array.isArray(result.object) && result.object.length > 0) {
				const items = result.object.map((item: any) => ({
					key: item.menuCateID.toString(),
					label: item.menuCateName,
				}));
				setMenuItems(items);
			} else {
				setMenuItems([
					{
						key: '1',
						label: 'Chưa tạo thực đơn',
						disabled: true,
					},
				]);
				message.error('Không có danh mục thực đơn.');
			}
		} catch (error) {
			console.error('Error fetching menu categories:', error);
			setMenuItems([
				{
					key: '1',
					label: 'Chưa tạo thực đơn',
					disabled: true,
				},
			]);
			message.error('Có lỗi xảy ra khi lấy danh sách thực đơn.');
		}
	};

	const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'menuGroupName',
			key: 'menuGroupName',
			render: (menuGroupName: string, record: any) => {
				return <span>
					{menuGroupName}<br></br>
					<span style={{ fontSize: '12px', marginLeft: '16px' }}>{`${record.price}VND`}</span>
				</span>
			},
			width: 200,
		},
		...days.map((day, index) => ({
			title: `${dayNames[index]} (${dayjs(day, 'DD/MM/YYYY').format('DD/MM')})`,
			key: day,
			render: (_: any, record: any) => {
				const cellKey = `${record.menuGroupID}-${day}`;
				const foods = selectedMenu[cellKey] || [];
				const menuID = Array.isArray(selectedMenuID)
					? selectedMenuID.find(
						(m: any) => m.menuGroupID === record.menuGroupID && dayjs(m.menuDate).format('DD/MM/YYYY') === day,
					)?.menuID
					: null;
				return (
					<div>
						{foods.length > 0 ? (
							<ul>
								<div className='flex items-center justify-center'>
									<div>
										{foods.map((food: FoodItem) => (
											<div key={food.foodId} className='group mb-2 flex flex-col'>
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
									</div>

									<div className='ml-2'>
										{data?.status !== 3 && !(data?.status === 1 && data?.isDraft === false) && (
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
							</ul>
						) : (
							((data === null) || (data?.status === 1 && data.isDraft === true) || data?.status === 2) && dayjs(day, 'DD/MM/YYYY') > dayjs() && (

								<Dropdown
									menu={{
										items: menuItems,
										onClick: (menu) => {
											handleMenuClick(menu, record.menuGroupID, dayjs(day, 'DD/MM/YYYY').add(12, 'hour').toISOString());
										},
									}}
									trigger={['click']}
									onOpenChange={() => GetListMenuCateByCustomer(record.menuGroupID)}
								>
									<a>
										<PlusOutlined /> Tạo thực đơn
									</a>
								</Dropdown>
							)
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
								{data.status === 1 && data.isDraft === true && <span className='text-blue-500'>Đang tạo</span>}
								{data.status === 1 && data.isDraft === false && <span className='text-blue-500'>Đang chờ xác nhận</span>}
								{data.status === 3 && <span className='text-green-500'>Đã xác nhận</span>}
								{data.status === 2 && <span className='text-red-500'>Từ chối</span>}
							</>
						) : (
							<span className='text-red-500'>Menu này chưa được tạo</span>
						)}
					</p>
					<DatePicker
						defaultValue={dayjs(weekStart)}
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
				<div className='mt-6 flex gap-10'>
					<div className='flex items-center gap-10'>
						{data?.notes && (<p className='text-3xl font-bold text-blue-500'>Ghi chú thực đơn tuần:</p>)}
						<p className='text-xl'>{data?.notes}</p>
					</div>
					{data?.status !== 3 && !(data?.status === 1 && data.isDraft === false) && (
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
					onClose={() => { setIsRiceSelectModal(false) }}
					onSucces={() => { getMenuDetail() }}
					customerID={id}
					menuGroupID={selectedMenuDetails.menuGroupID}
					menuDate={selectedMenuDetails.menuDate}
					menuCateID={selectedMenuDetails.menuCateID}
				/>
				<EditMenuModal
					isVisible={isEditMenuModal}
					onClose={() => { setIsEditMenuModal(false) }}
					onSucces={() => { getMenuDetail() }}
					menuGroupID={selectedMenuDetails.menuGroupID}
					menuID={menuIDs}
					menuStatus={data?.status}
				/>
			</Form>
		</div>
	);
};

export default FoodSelectorTable;
