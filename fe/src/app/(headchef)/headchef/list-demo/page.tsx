'use client';
import fetcher from '@/api/fetcher';
import { Table, Button, Input, DatePicker, Space, Typography, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';

const { Title } = Typography;

const IngredientOfCustomer = () => {
	const [data, setData] = useState<any>({ ListDish: [], ListIngredientSynthetic: [] });
	const [loading, setLoading] = useState(false);
	const [customers, setCustomers] = useState<any[]>([]);
	const [ingredients, setIngredients] = useState<any[]>([]);
	const router = useRouter();

	const [params, setParams] = useState({
		CustomerID: '',
		IngredientID: '',
		Date: dayjs().format('YYYY-MM-DD'),
	});

	const fetchCustomerList = async () => {
		try {
			const response = await fetcher('/api/Ingredient/GetListCusForFilter_ByHC');
			const result = await response.json();
			if (result.status === 0) {
				setCustomers(result.object);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		}
	};

	const fetchIngredientList = async () => {
		try {
			const response = await fetcher(`/api/Ingredient/GetListIngreByHC_date?Date=${params.Date}`);
			const result = await response.json();
			if (result.status === 0) {
				setIngredients(result.object);
			}
		} catch (error) {
			console.error('Error fetching ingredients:', error);
		}
	};

	const fetchListIngredientOfCustomer = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`/api/Ingredient/GetListIngredient_OfEachCustomer?CustomerID=${params.CustomerID}&IngredientID=${params.IngredientID}&Date=${params.Date}`,
				{ method: 'GET' },
			);
			const result = await response.json();
			if (result.status === 0) {
				setData(result.object);
			}
		} catch (error) {
			console.error('Error fetching ingredient data:', error);
			message.error('Vui lòng chọn khách hàng');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchCustomerList();
		fetchIngredientList();
		fetchListIngredientOfCustomer();
	}, [params]);

	const handleDateChange = (date: dayjs.Dayjs | null, dateString: string | string[]) => {
		if (!Array.isArray(dateString)) {
			setParams({ ...params, Date: dateString });
		}
	};

	const columnsDishes = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
			render: (_: any, __: any, index: number) => <span>{index + 1}</span>,
		},
		{ title: 'Món ăn', dataIndex: 'dishName', key: 'dishName' },
		{
			title: 'Nguyên Liệu',
			dataIndex: 'ingredients',
			key: 'ingredients',
			render: (ingredients: any[]) => (
				<ul className='pl-4'>
					{ingredients?.map((ingredient) => <li key={ingredient.ingredientID}>{ingredient.ingredientName}</li>)}
				</ul>
			),
		},
		{
			title: 'Số Lượng',
			dataIndex: 'ingredients',
			key: 'ingredients',
			render: (ingredients: any[]) => (
				<ul className='pl-4'>
					{ingredients?.map((ingredient) => <li key={ingredient.ingredientID}>
						{ingredient.quantity ? parseFloat(ingredient.quantity).toFixed(2) : '0'}Kg
						</li>)}
				</ul>
			),
		},
		{ title: 'Ghi chú', dataIndex: 'notes', key: 'notes', render: (notes: string[]) => notes?.join(', ') },
	];

	const columnsIngredients = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
			render: (_: any, __: any, index: number) => <span>{index + 1}</span>,
		},
		{ title: 'Nguyên Liệu', dataIndex: 'ingredientName', key: 'ingredientName' },
		{ title: 'Số lượng', dataIndex: 'quantity', key: 'quantity', render: (quantity: any) => (<>{quantity ? parseFloat(quantity).toFixed(2) : '0'}Kg</>)},
	];

	return (
		<div className='rounded-lg bg-white p-6 shadow-lg'>
			<div className='mb-4 flex'>
				<Button
					onClick={() => router.back()}
				>
					Trở về
				</Button>
			</div>

			<div className='mb-6 flex flex-col md:flex-row md:items-center md:justify-between'>
				<Title
					level={2}
					className='!m-0 mb-4 text-blue-700 md:mb-0'
				>
					Quản lý Nguyên Liệu Khách Hàng
				</Title>
				<Space className='flex-wrap'>
					<Select
						placeholder='Chọn Khách Hàng'
						mode="multiple"
						allowClear
						className='w-64'
						options={customers.map((customer) => ({ label: customer.companyName, value: customer.customerID }))}
						onChange={(value) => setParams({ ...params, CustomerID: value ? value : '' })}
					/>
					<Select
						placeholder='Chọn Nguyên Liệu'
						allowClear
						mode="multiple"
						className='w-64'
						options={ingredients.map((ingredient) => ({
							label: ingredient.ingredientName,
							value: ingredient.ingredientID,
						}))}
						onChange={(value) => setParams({ ...params, IngredientID: value ? value : '' })}
					/>
					<DatePicker
						onChange={handleDateChange}
						placeholder='Chọn ngày'
						value={params.Date ? dayjs(params.Date) : null}
						className='rounded-md'
					/>
				</Space>
			</div>

			<div className='flex flex-col gap-8 md:flex-row'>
				<div className='md:w-2/3'>
					<h3 className='mb-2 text-center text-lg font-semibold text-gray-700'>Danh sách món ăn</h3>
					<Table
						dataSource={data?.ListDish || []}
						columns={columnsDishes}
						rowKey='dishID'
						loading={loading}
						pagination={false}
						className='rounded-md border'
					/>
				</div>

				<div className='md:w-1/3'>
					<h3 className='mb-2 text-center text-lg font-semibold text-gray-700'>Tổng hợp nguyên liệu</h3>
					<Table
						dataSource={data?.ListIngredientSynthetic || []}
						columns={columnsIngredients}
						rowKey='ingredientID'
						loading={loading}
						pagination={false}
						className='rounded-md border'
					/>
				</div>
			</div>

			<div className='mt-6 flex justify-end'>
				<Button
					type='primary'
					className='rounded-md px-6 py-2'
				>
					Xác Nhận Tổng Hợp
				</Button>
			</div>
		</div>
	);
};

export default IngredientOfCustomer;
