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
	quantity30000?: number;
	quantity50000?: number;
	notes?: string;
	status?: [string];
	headchef?: string;
	phone?: string;
}

interface CreateOrderProps {
	order?: OrderFormValues;
}

export const CreateOrder = ({ order }: CreateOrderProps) => {
	const [isNoonChecked, setIsNoonChecked] = useState(false);
	const [isAfternoonChecked, setIsAfternoonChecked] = useState(false);
	const [isEveningChecked, setIsEveningChecked] = useState(false);
	const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs(new Date()));
	const [weekday, setWeekday] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const [messageApi, contextHolder] = message.useMessage();
	const [note, setNote] = useState('');

	const { data } = useFetch<OrderInfoResponse>(
		`${PUBLIC_ENDPOINTS.GET_ORDERINFOR}?OrderDate=${selectedDate ?? dayjs(new Date()).format('YYYY-MM-DD')}`,
		{},
		{
			onSucces: (data) => {
				const existedMealTypeNames = data.Meal?.map((item) => item.mealTypeName) ?? [];
				setIsNoonChecked(existedMealTypeNames?.includes('Suất ăn trưa (chính)'));
				setIsAfternoonChecked(existedMealTypeNames?.includes('chiều'));
				setIsEveningChecked(existedMealTypeNames?.includes('Suất ăn phụ ca chiều'));
			},
		},
	);

	console.log(data);
	//const username = JSON.parse(getCookie(USERNAME)?.toString() ?? '') ;

	const [totals, setTotals] = useState({
		noon: 0,
		afternoon: 0,
		evening: 0,
	});

	const [values, setValues] = useState({
		noon: {
			quantity30000: 0,
			quantity50000: 0,
		},
		afternoon: {
			quantity30000: 0,
			quantity50000: 0,
		},
		evening: {
			quantity30000: 0,
			quantity50000: 0,
		},
	});

	const updateTotal = ({
		isAfternoonChecked,
		isEveningChecked,
		isNoonChecked,
	}: {
		isNoonChecked?: boolean;
		isAfternoonChecked?: boolean;
		isEveningChecked?: boolean;
	}) => {
		setTotals({
			noon: isNoonChecked ? values.noon.quantity30000 * 30000 + values.noon.quantity50000 * 50000 : 0,
			afternoon: isAfternoonChecked
				? values.afternoon.quantity30000 * 30000 + values.afternoon.quantity50000 * 50000
				: 0,
			evening: isEveningChecked ? values.evening.quantity30000 * 30000 + values.evening.quantity50000 * 50000 : 0,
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
					quantity: values.afternoon.quantity30000 + values.afternoon.quantity50000
				},
				{
					mealID: data?.object.Meal?.[0].mealID, // check xem có được k 
					menuID: data?.object.Customer?.menuID,
					menuPriceID: data?.object.Meal?.[0].mealPrice?.[1].mealPriceID,
					quantity: values.afternoon.quantity30000 + values.afternoon.quantity50000
				},
				{
					mealID: data?.object.Meal?.[0].mealID, // check xem có được k 
					menuID: data?.object.Customer?.menuID,
					menuPriceID: data?.object.Meal?.[0].mealPrice?.[1].mealPriceID,
					quantity: values.afternoon.quantity30000 + values.afternoon.quantity50000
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
								setIsNoonChecked(e.target.checked);
								updateTotal({ isAfternoonChecked, isEveningChecked, isNoonChecked: e.target.checked });
							}}
							checked={isNoonChecked}
						>
							Suất ăn trưa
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
									value={values.noon.quantity30000}
									onChange={(value) => {
										setValues((prev) => ({ ...prev, noon: { ...prev.noon, quantity30000: value ?? 0 } }));
										updateTotal({ isAfternoonChecked, isEveningChecked, isNoonChecked });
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
									value={values.noon.quantity50000}
									onChange={(value) => {
										setValues((prev) => ({ ...prev, noon: { ...prev.noon, quantity50000: value ?? 0 } }));
										updateTotal({ isAfternoonChecked, isEveningChecked, isNoonChecked });
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.noon} VND</div>
				</div>
				<div className='mb-3 flex items-center justify-between border-b pb-3'>
					<div className='flex-1 text-center'>
						<Checkbox
							onChange={(e) => {
								setIsAfternoonChecked(e.target.checked);
								updateTotal({ isAfternoonChecked: e.target.checked, isEveningChecked, isNoonChecked });
							}}
							checked={isAfternoonChecked}
						>
							Suất ăn chiều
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
									value={values.afternoon.quantity30000}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											afternoon: values.afternoon.quantity50000 * 50000 + (value ?? 0) * 30000,
										}));
										setValues((prev) => ({ ...prev, afternoon: { ...prev.afternoon, quantity30000: value ?? 0 } }));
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
									value={values.afternoon.quantity50000}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											afternoon: values.afternoon.quantity30000 * 30000 + (value ?? 0) * 50000,
										}));
										setValues((prev) => ({ ...prev, afternoon: { ...prev.afternoon, quantity50000: value ?? 0 } }));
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
								setIsEveningChecked(e.target.checked);
								updateTotal({ isAfternoonChecked, isEveningChecked: e.target.checked, isNoonChecked });
							}}
							checked={isEveningChecked}
						>
							Suất ăn Tối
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
									value={values.evening.quantity30000}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											evening: values.evening.quantity50000 * 50000 + (value ?? 0) * 30000,
										}));
										setValues((prev) => ({ ...prev, evening: { ...prev.evening, quantity30000: value ?? 0 } }));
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
									value={values.evening.quantity50000}
									onChange={(value) => {
										setTotals((prev) => ({
											...prev,
											evening: values.evening.quantity30000 * 30000 + (value ?? 0) * 50000,
										}));
										setValues((prev) => ({ ...prev, evening: { ...prev.evening, quantity50000: value ?? 0 } }));
									}}
									placeholder='Số lượng'
								/>
							</div>
						</div>
					</div>
					<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>{totals.evening} VND</div>
				</div>

				<div className='mt-4 flex items-center justify-between border-t pt-3'>
					<p className='flex-1 font-medium text-gray-700'>Tổng tiền:</p>
					<div className='flex-1 text-right font-semibold text-gray-700'>
						{totals.noon + totals.afternoon + totals.evening} VND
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
