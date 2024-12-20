'use client';
import fetcher from '@/api/fetcher';
import { Table, Button, Input, DatePicker, Space, Typography, Pagination, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import DishIngredientModal from './components/DishIngredientModal';
import { useRouter } from 'next/navigation';

const { Title, Text } = Typography;
const { TextArea } = Input;

const IngredientSummary = () => {
	const [data, setData] = useState<any>({ ListIngredientGenerate: [], total: 0 });
	const [loading, setLoading] = useState(false);
	const [modalVisible, setModalVisible] = useState(false);
	const [selectedIngredientId, setSelectedIngredientId] = useState<string | null>(null);
	const [selectedIngredientName, setSelectedIngredientName] = useState<string | null>(null);
	const [selectedDate, setSelectedDate] = useState<string | null>(null);
	const [groupMenu, setGroupMenu] = useState<any[]>([]);
	const router = useRouter();
	const [params, setParams] = useState({
		PageSize: 5,
		CurrentPage: 1,
		Date: dayjs().format('YYYY-MM-DD'),
		mealCateID: 0,
	});

	const fetchListIngredientGenerate = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`/api/Ingredient/GetListIngredientGenerate?MealCateID=${params.mealCateID}&date=${params.Date}&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
				{ method: 'GET' },
			);
			const result = await response.json();
			setData(result?.object || { ListIngredientGenerate: [], total: 0 });
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	const fetchGroupMenu = async () => {
		try {
			const response = await fetcher('/api/MealShift/GetListMealCate', { method: 'GET' });
			const result = await response.json();
			if (result.status === 0) {
				setGroupMenu(result.object);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	const handelConfirm = async () => {
		try {
			const response = await fetcher('/api/Ingredient/CreateListIngredient', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({Date: params.Date} ),
			});
			const result = await response.json();
			if (result.status === 0) {
				message.success('Xác nhận thành công');
			} else {
				message.error('Xác nhận thất bại');
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	useEffect(() => {
		fetchListIngredientGenerate();
		fetchGroupMenu();
	}, [params]);

	const openModal = (ingredientId: string, ingredientName: string) => {
		setSelectedIngredientId(ingredientId);
		setSelectedIngredientName(ingredientName);
		setSelectedDate(params.Date);
		setModalVisible(true);
	};

	const closeModal = () => {
		setModalVisible(false);
		setSelectedIngredientId(null);
		setSelectedDate(null);
		setSelectedIngredientName(null);
	};

	const columns = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
		},
		{ title: 'Nguyên Liệu', dataIndex: 'ingredientName', key: 'ingredientName' },
		{ title: 'Tổng Số Lượng', dataIndex: 'quantity', key: 'quantity',
			render: (quantity: any, record: any) => (
				<span> {quantity}{record.unit}</span>
			)
			},
		{ title: 'Món Ăn Liên Quan', dataIndex: 'dishes', key: 'dishes' },
		{
			title: 'Detail',
			key: 'detail',
			render: (_: any, record: any) => (
				<Button
					type='link'
					onClick={() => openModal(record.ingredientID, record.ingredientName)}
				>
					Chi Tiết
				</Button>
			),
		},
	];

	const handleDateChange = (date: dayjs.Dayjs | null, dateString: string | string[]) => {
		if (Array.isArray(dateString)) {
			return;
		}
		setParams({ ...params, Date: dateString });
	};

	const resetFilters = () => {
		setParams({
			...params,
			Date: dayjs().format('YYYY-MM-DD'),
			mealCateID: 0,
		});
	};

	return (
		<div className='rounded-lg bg-white p-6 shadow-md'>
			<div className='mb-6 flex flex-col items-center justify-between md:flex-row'>
				<Title
					level={2}
					className='!m-0'
				>
					Tổng Hợp và Kiểm Tra Nguyên Liệu
				</Title>
				<Space>
					<Select
						allowClear
						placeholder='Chọn Ca Ăn'
						className='w-64'
						options={groupMenu.map((groupMenu) => ({ label: groupMenu.mealCateName, value: groupMenu.mealCateID }))}
						onChange={(value) => setParams({ ...params, mealCateID: value })}
					/>
					<DatePicker
						onChange={handleDateChange}
						placeholder='Chọn ngày'
						value={params.Date ? dayjs(params.Date) : null}
						className='rounded-md'
					/>
					<Button
						onClick={resetFilters}
						type='default'
						className='rounded-md'
					>
						Đặt lại
					</Button>
				</Space>
			</div>
			<div className='mb-4 flex'>
				<Button
					onClick={() => router.push('/management_headchef/list-demo')}
					className='w-full'
				>
					Tổng hợp nguyên liệu theo từng khách hàng
				</Button>
			</div>

			<Table
				dataSource={data?.ListIngredientGenerate.map((item: any, index: number) => {
					return {
						...item,
						index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
					};
				})}
				columns={columns}
				rowKey='ingredientID'
				loading={loading}
				pagination={false}
				className='overflow-hidden rounded-md'
			/>
			<Pagination
				current={params.CurrentPage}
				pageSize={params.PageSize}
				total={data?.Total}
				pageSizeOptions={['5', '10', '15', '20']}
				showSizeChanger
				onChange={(page, pageSize) =>
					setParams((prev) => ({
						...prev,
						CurrentPage: page,
						PageSize: pageSize,
					}))
				}
				style={{ marginTop: '16px' }}
			/>

			<div className='mt-6'>
				<Text className='mb-2 block font-medium'>Ghi chú thêm:</Text>
				<TextArea
					placeholder='Nhập ghi chú...'
					rows={3}
					className='mb-4 rounded-md'
				/>
				<div className='mt-2 flex justify-end'>
					<Button
            			onClick = {() => handelConfirm()}
						type='primary'
						className='rounded-md'
					>
						Xác Nhận Tổng Hợp
					</Button>
				</div>
			</div>

			{modalVisible && (
				<DishIngredientModal
					isVisible={modalVisible}
					onClose={closeModal}
					IngredientId={selectedIngredientId}
					IngredientDate={selectedDate}
					IngredientName={selectedIngredientName}
				/>
			)}
		</div>
	);
};

export default IngredientSummary;
