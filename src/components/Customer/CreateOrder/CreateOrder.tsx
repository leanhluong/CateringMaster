'use client';

import { USERNAME } from '@/constant/cookieKeys';
import { Button, Checkbox, Flex, Form, Input, InputNumber, Table, DatePicker, message } from 'antd';
import { getCookie } from 'cookies-next';
import { useState, useEffect } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { useFetch } from '@/api/useFetch';
import { PUBLIC_ENDPOINTS } from '@/api/constants';
import { Customer } from '@/types';
import { MealType } from '@/types/MealType';
import { useRouter } from 'next/navigation';
import { creatOrder } from '@/api/customer/createOrder';
import 'dayjs/locale/vi';
dayjs.locale('vi');

interface OrderInfoResponse {
	Customer?: Customer;
	Meal?: MealType[];
}

export interface OrderFormValues {
	id?: number;
	companyName?: string;
	representative?: string;
	taxCode?: string;
	address?: string;
	session?: string[];
	totalAmount?: string;
	mainCourse?: string;
	mealTypePrice?: string;
	quantity1?: number;
	quantity2?: number;
	notes?: string;
	status?: [string];
	headchef?: string;
	phone?: string;
}

interface CreateOrderProps {
	order?: OrderFormValues;
}

export const CreateOrder = ({ order }: CreateOrderProps) => {
	const [islunchChecked, setIslunchChecked] = useState(false);
	const [isafternoonChecked, setIsafternoonChecked] = useState(false);
	const [isdinnerChecked, setIsdinnerChecked] = useState(false);
	const [isbreakfastChecked, setIsbreakfastChecked] = useState(false);
	const [isnightChecked, setIsnightChecked] = useState(false);
	const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs(new Date()));
	const [weekday, setWeekday] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const [messageApi, contextHolder] = message.useMessage();
	const [note, setNote] = useState('');
	const [totals, setTotals] = useState({
		breakfast: 0,
		lunch: 0,
		afternoon: 0,
		dinner: 0,
		night: 0,
	});

	const [values, setValues] = useState({
		breakfast: {
			quantity1: 0,
			quantity2: 0,
		},
		lunch: {
			quantity1: 0,
			quantity2: 0,
		},
		afternoon: {
			quantity1: 0,
			quantity2: 0,
		},
		dinner: {
			quantity1: 0,
			quantity2: 0,
		},
		night: {
			quantity1: 0,
			quantity2: 0,
		},
	});

	const { data } = useFetch<OrderInfoResponse>(
		`${PUBLIC_ENDPOINTS.GET_ORDERINFOR}?OrderDate=${selectedDate ?? dayjs(new Date()).format('YYYY-MM-DD')}`,
		{},
		{
			onSucces: (data) => {
				const existedMealTypeNames = data.Meal?.map((item) => item.mealTypeName) ?? [];
				setIsbreakfastChecked(existedMealTypeNames?.includes('Suất ăn sáng'));
				setIslunchChecked(existedMealTypeNames?.includes('Suất ăn trưa (chính)'));
				setIsafternoonChecked(existedMealTypeNames?.includes('Suất ăn phụ ca chiều'));
				setIsdinnerChecked(existedMealTypeNames?.includes('Suất ăn chính ca đêm'));
				setIsnightChecked(existedMealTypeNames?.includes('Suất ăn phụ ca đêm'));
			},
		},
	);

	console.log(data);
	//const username = JSON.parse(getCookie(USERNAME)?.toString() ?? '') ;

	const updateTotal = ({
		isbreakfastChecked,
		isafternoonChecked,
		isdinnerChecked,
		islunchChecked,
		isnightChecked,
	}: {
		isbreakfastChecked?: boolean
		islunchChecked?: boolean;
		isafternoonChecked?: boolean;
		isdinnerChecked?: boolean;
		isnightChecked?: boolean;
	}) => {
		setTotals({
			breakfast: islunchChecked ? values.breakfast.quantity1 * 30000 + values.lunch.quantity2 * 50000 : 0,
			lunch: islunchChecked ? values.lunch.quantity1 * 30000 + values.lunch.quantity2 * 50000 : 0,
			afternoon: isafternoonChecked? values.afternoon.quantity1 * 30000 + values.afternoon.quantity2 * 50000: 0,
			dinner: isdinnerChecked ? values.dinner.quantity1 * 30000 + values.dinner.quantity2 * 50000 : 0,
			night: isdinnerChecked ? values.night.quantity1 * 30000 + values.dinner.quantity2 * 50000 : 0,
		});
	};

	const onFinish = async () => {
		try {
			setIsLoading(true);
			// const meals = data?.object.Meal?.map((item) => {
			// 	return { mealID: 'string', menuID: 'string', menuPriceID: 'string', quantity: 0 };
			// });
			const payload = {
				customerId: data?.object.Customer?.customerID,
				orderdate: selectedDate,
				totalPrice: totals.afternoon,
				note: note,
				orderItems: [{
					mealID: data?.object.Meal?.[0].mealID, 
					menuID: data?.object.Customer?.menuID,
					menuPriceID: data?.object.Meal?.[0].mealPrice?.[1].mealPriceID,
					quantity: values.afternoon.quantity1 + values.afternoon.quantity2
				},
				{
					mealID: data?.object.Meal?.[0].mealID, // check xem có được k 
					menuID: data?.object.Customer?.menuID,
					menuPriceID: data?.object.Meal?.[0].mealPrice?.[1].mealPriceID,
					quantity: values.afternoon.quantity1 + values.afternoon.quantity2
				}
				]
			};

			const responseData = await creatOrder(payload);
			console.log(responseData);

			messageApi.success('creatOrder successful! ');

			// Redirect to home after a delay
			setTimeout(() => {
				router.push('/');
			}, 1500);
		} catch (error) {
			messageApi.error('creatOrdergit failed. Please try again.');
		} finally {
			setIsLoading(false);
		}
	};

	// Hàm cập nhật ngày và thứ
	const handleDateChange = (date: Dayjs | null) => {
		setSelectedDate(date);
		setWeekday(date ? date.format('dddd, DD/MM/YYYY') : '');
	};

	return (
		<div className='container mx-auto mt-8 rounded-lg bg-white p-8 shadow-lg'>
			<h2 className='mb-10 text-center text-3xl font-semibold text-primary'>Order Form</h2>
			{contextHolder}
			<div className='mb-6 flex w-1/3 items-center'>
				<label className='mr-3 text-nowrap font-semibold'> Tên công ty:</label>
				<Input
					className=''
					readOnly
					value={data?.object.Customer?.companyName}
					placeholder='VD: Cty cổ phần ABC'
				/>
			</div>
			<div className='mb-6 flex w-1/3 items-center'>
				<label className='mr-3 text-nowrap font-semibold'> Người đại diện:</label>
				<Input
					className=''
					value={data?.object.Customer?.representName}
					readOnly
					placeholder='Người đại diện'
				/>
			</div>
			<div className='mb-6 flex w-1/3 items-center'>
				<label className='mr-3 text-nowrap font-semibold'> Mã số thuế:</label>
				<Input
					className=''
					value={data?.object.Customer?.taxcode}
					readOnly
					placeholder='Mã số thuế'
				/>
			</div>
			<div className='mb-6 flex w-1/3 items-center'>
				<label className='mr-3 text-nowrap font-semibold'> Địa chỉ:</label>
				<Input
					className=''
					value={data?.object.Customer?.address}
					readOnly
					placeholder='địa chỉ'
				/>
			</div>
			<div className='mb-6 flex w-1/3 items-center'>
				<label className='mr-3 text-nowrap font-semibold'>Order Date:</label>
				<DatePicker
					className=''
					onChange={handleDateChange}
					value={selectedDate}
					format='DD/MM/YYYY'
				/>
			</div>
			<div className='rounded-lg border p-4 shadow-md'>
				<div className='mb-3 flex items-center justify-between border-b pb-3 font-semibold'>
					<p className='flex-1 text-center'>Ca ăn</p>
					<p className='flex-1 text-center'>{weekday || 'Chọn ngày'}</p>
					<p className='flex-1 text-center'>Loại Suất ăn và số lượng</p>
					<p className='mr-10 flex-1 text-right'>Tổng tiền</p>
				</div>
				<div className='mb-3 flex items-center justify-between border-b pb-3'>
					<div className='flex-1 text-center'>
						<Checkbox
							onChange={(e) => {
								setIsbreakfastChecked(e.target.checked);
								updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
							}}
							checked={isbreakfastChecked}
						>
							Suất ăn sáng	
						</Checkbox>
					</div>
					<div className='flex-1 text-center'>
						{data?.object.Customer?.foodList.map((item) => {
							return <p>{item}</p>;
						})}
					</div>
					<div className='flex flex-1 flex-col items-center gap-2'>
						<div className='flex items-center'>
							<p>Suất 30k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.breakfast.quantity1}
									onChange={(value) => {
										setValues((prev) => ({ ...prev, breakfast: { ...prev.breakfast, quantity1: value ?? 0 } }));
										updateTotal({ isafternoonChecked, isdinnerChecked, isbreakfastChecked });
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
						<div className='flex items-center'>
							<p>Suất 50k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.breakfast.quantity2}
									onChange={(value) => {
										setValues((prev) => ({ ...prev, breakfast: { ...prev.breakfast, quantity2: value ?? 0 } }));
										updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.lunch} VND</div>
				</div>
				<div className='mb-3 flex items-center justify-between border-b pb-3'>
					<div className='flex-1 text-center'>
						<Checkbox
							onChange={(e) => {
								setIslunchChecked(e.target.checked);
								updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked, });
							}}
							checked={islunchChecked}
						>
							Suất ăn trưa (chính)
						</Checkbox>
					</div>
					<div className='flex-1 text-center'>
						{data?.object.Customer?.foodList.map((item) => {
							return <p>{item}</p>;
						})}
					</div>
					<div className='flex flex-1 flex-col items-center gap-2'>
						<div className='flex items-center'>
							<p>Suất 30k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.lunch.quantity1}
									onChange={(value) => {
										setValues((prev) => ({ ...prev, lunch: { ...prev.lunch, quantity1: value ?? 0 } }));
										updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
						<div className='flex items-center'>
							<p>Suất 50k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.lunch.quantity2}
									onChange={(value) => {
										setValues((prev) => ({ ...prev, lunch: { ...prev.lunch, quantity2: value ?? 0 } }));
										updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.lunch} VND</div>
				</div>
				<div className='mb-3 flex items-center justify-between border-b pb-3'>
					<div className='flex-1 text-center'>
						<Checkbox
							onChange={(e) => {
								setIsafternoonChecked(e.target.checked);
								updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
							}}
							checked={isafternoonChecked}
						>
							Suất ăn phụ ca chiều
						</Checkbox>
					</div>
					<div className='flex-1 text-center'>
						<p>món 1</p>
						<p>món 2</p>
					</div>
					<div className='flex flex-1 flex-col items-center gap-2'>
						<div className='flex items-center'>
							<p>Suất 30k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.afternoon.quantity1}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											afternoon: values.afternoon.quantity2 * 50000 + (value ?? 0) * 30000,
										}));
										setValues((prev) => ({ ...prev, afternoon: { ...prev.afternoon, quantity1: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
						<div className='flex items-center'>
							<p>Suất 50k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.afternoon.quantity2}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											afternoon: values.afternoon.quantity1 * 30000 + (value ?? 0) * 50000,
										}));
										setValues((prev) => ({ ...prev, afternoon: { ...prev.afternoon, quantity2: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.afternoon} VND</div>
				</div>
				<div className='mb-3 flex items-center justify-between'>
					<div className='flex-1 text-center'>
						<Checkbox
							onChange={(e) => {
								setIsdinnerChecked(e.target.checked);
								updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
							}}
							checked={isdinnerChecked}
						>
							Suất ăn chính ca đêm
						</Checkbox>
					</div>
					<div className='flex-1 text-center'>
						<p>món 1</p>
						<p>món 2</p>
					</div>
					<div className='flex flex-1 flex-col items-center gap-2'>
						<div className='flex items-center'>
							<p>Suất 30k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.dinner.quantity1}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											dinner: values.dinner.quantity2 * 50000 + (value ?? 0) * 30000,
										}));
										setValues((prev) => ({ ...prev, dinner: { ...prev.dinner, quantity1: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
						<div className='flex items-center'>
							<p>Suất 50k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.dinner.quantity2}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											dinner: values.dinner.quantity1 * 30000 + (value ?? 0) * 50000,
										}));
										setValues((prev) => ({ ...prev, dinner: { ...prev.dinner, quantity2: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.dinner} VND</div>
				</div>
				<div className='mb-3 flex items-center justify-between'>
					<div className='flex-1 text-center'>
						<Checkbox
							onChange={(e) => {
								setIsnightChecked(e.target.checked);
								updateTotal({ isafternoonChecked, isdinnerChecked, islunchChecked });
							}}
							checked={isdinnerChecked}
						>
							Suất ăn phụ ca đêm
						</Checkbox>
					</div>
					<div className='flex-1 text-center'>
						<p>món 1</p>
						<p>món 2</p>
					</div>
					<div className='flex flex-1 flex-col items-center gap-2'>
						<div className='flex items-center'>
							<p>Suất 30k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.night.quantity1}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											night: values.night.quantity2 * 50000 + (value ?? 0) * 30000,
										}));
										setValues((prev) => ({ ...prev, night: { ...prev.night, quantity1: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
						<div className='flex items-center'>
							<p>Suất 50k</p>
							<div className='ml-2 w-20'>
								<InputNumber
									min={0}
									value={values.night.quantity2}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											night: values.night.quantity1 * 30000 + (value ?? 0) * 50000,
										}));
										setValues((prev) => ({ ...prev, night: { ...prev.night, quantity2: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.night} VND</div>
				</div>


				<div className='mt-4 flex items-center justify-between border-t pt-3'>
					<p className='flex-1 font-medium text-gray-700'>Tổng tiền:</p>
					<div className='flex-1 text-right font-semibold text-gray-700'>
						{totals.breakfast + totals.lunch + totals.afternoon + totals.dinner + totals.night } VND
					</div>
				</div>
			</div>

			<div className='mt-4'>
				<Input.TextArea
					//value={note}
					name='note'
					placeholder='Ghi chú'
					rows={6}
					style={{ width: '100%' }}
				/>
			</div>
			<Button
				type='primary'
				htmlType='submit'
				className='hover:bg-primary-dark mt-4 w-full uppercase focus:outline-none'
				onClick={() => {
					onFinish();
				}}
			>
				Gửi
			</Button>
		</div>
	);
};
