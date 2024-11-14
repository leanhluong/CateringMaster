'use client';

import { Button, Checkbox, Flex, Form, Input, InputNumber, Table, DatePicker, message } from 'antd';
import { useState, useEffect } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { Customer } from '@/types';
import { MealType } from '@/types/MealType';
import { useRouter } from 'next/navigation';
import { creatOrder } from '@/api/customer/createOrder';
import 'dayjs/locale/vi';
import { PUBLIC_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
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
	const [data, setData] = useState<any>();
	const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs(new Date()));
	const [weekday, setWeekday] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const [messageApi, contextHolder] = message.useMessage();
	const [note, setNote] = useState('');
	const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
	const [totalAmounts, setTotalAmounts] = useState<{ [key: string]: number }>({});
	const [orderTotal, setOrderTotal] = useState<number>(0);

	const fetchData = async () =>{
		try {
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.GET_ORDER_INFOR}?OrderDate=${selectedDate}`,
				{method: 'GET'},
				false);
			const result = await response.json();
			setData(result);
		} catch (error) {
			console.error('Error', error);
		}
	}
	useEffect(() => {
		fetchData();
	}, [selectedDate]);
	console.log('123',data);

	
	const onFinish = async () => {
		try {
			const orderItems = data?.object?.Meal?.flatMap((meal: any) =>
				meal.mealPrice.map((al: any) => ({
					mealID: meal.mealID,
					menuID: data?.object.Customer?.menuID,
					mealPriceID: al.mealPriceID,
					quantity: quantities[`${meal.mealID}-${al.mealPriceID}`] || 0,
				}))
			);
			console.log(orderItems);

			setIsLoading(true);
			// const meals = data?.object.Meal?.map((item) => {
			// 	return { mealID: 'string', menuID: 'string', menuPriceID: 'string', quantity: 0 };
			// });
			const payload = {
				customerId: data?.object.Customer?.customerID,
				orderdate: selectedDate,
				totalPrice: 99,
				note: note,
				orderItems
			};			
			const responseData = await creatOrder(payload);
			console.log(responseData);
			// if(responseData?.isOk){
            //     console.log(responseData);
                 messageApi.success("Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...");				
            //     setTimeout(() => {
            //         router.push('/login');
            //     }, 1500);
            // }else {
            //     messageApi.error(responseData?.object || "Đăng ký thất bại. Vui lòng thử lại.");
            // }  
		} catch (error) {
			messageApi.error('creatOrdergit failed. Please try again.');
		} finally {
			setIsLoading(false);
		}
	};

	const handleDateChange = (date: Dayjs | null) => {
		setSelectedDate(date);
		setWeekday(date ? date.format('dddd, DD/MM/YYYY') : '');
	};
	
	const handleQuantityChange = (mealID: string, priceID: string, price: number, value: number) => {
		const key = `${mealID}-${priceID}`;
		const updatedQuantities = { ...quantities, [key]: value };
		setQuantities(updatedQuantities);

		// Tính tiền cho từng loại meal dựa trên giá và số lượng
		const totalAmountForMeal = price * value;	
		// Cập nhật tổng tiền cho từng meal
		const updatedTotalAmounts = { ...totalAmounts, [key]: totalAmountForMeal };	
		// Tính tổng tiền của toàn bộ order
		const newOrderTotal = Object.values(updatedTotalAmounts).reduce((sum, amount) => sum + amount, 0);
		setTotalAmounts(updatedTotalAmounts);
		setOrderTotal(newOrderTotal);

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
					<p className='flex-1 text-center ml-14'>Ca ăn</p>
					<p className='flex-1 text-center '>{weekday || dayjs(new Date()).format('dddd, DD/MM/YYYY').toString()}</p>
					<p className='flex-1 text-center'>Loại Suất ăn và số lượng</p>
					<p className='flex-1 text-center'>Tổng tiền</p>
				</div>
				{data?.object?.Meal?.map((meal: any)=>{
					return <div>
						<div className='mb-3 flex items-center justify-between border-b pb-3'>
							<div className='flex-1 text-center'>
								<Checkbox checked>
									{meal.mealTypeName}	
								</Checkbox>
							</div>
							<div className='flex-1 text-center '>
								<p>{meal.timeBegin} - {meal.timeEnd} </p>
							</div>
							<div >
								{meal?.mealPrice?.map((al: any, index: number) => (
									<div className='flex items-center m-2' key={al.mealPriceID}>
										<p>Xuất {al.price}:</p>
										<div className='ml-2 w-20'>
											<InputNumber
												min={0}
												placeholder='Số lượng'
												value={quantities[`${meal.mealID}-${al.mealPriceID}`] || 0}
												// onChange={(value) =>
												// 	setQuantities((prev) => ({
												// 		...prev,
												// 		[`${meal.mealID}-${al.mealPriceID}`]: value || 0,
												// 	}))
												// }
												onChange={(value) =>
													handleQuantityChange(meal.mealID, al.mealPriceID, al.price, value || 0)
												}
											/>
										</div>
									</div>
								))}
							</div>
							<div className='mr-5 flex-1 text-right font-semibold text-gray-700'>
								{/* {Object.keys(totalAmounts).length > 0
								? `${totalAmounts[`${meal.mealID}-${meal.mealPrice[0]?.mealPriceID}`] || 0} VND`
								: '0 VND'} */}
								{meal?.mealPrice?.reduce((sum: number, al: any) => {
									const key = `${meal.mealID}-${al.mealPriceID}`;
									return sum + (quantities[key] || 0) * al.price;
								}, 0)} VND
							</div>
						</div>
					</div>					
				})}
				<div className='mt-6 text-right font-semibold text-xl'>
					{orderTotal.toLocaleString()} VND
				</div>				
			</div>
			
			<div className='mt-4'>
				<Input.TextArea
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
