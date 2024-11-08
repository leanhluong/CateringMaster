'use client';

import { USERNAME } from '@/constant/cookieKeys';
import { Button, Checkbox, Flex, Form, Input, InputNumber, Table } from 'antd';
import { getCookie } from 'cookies-next';
import { useState, useEffect } from 'react';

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
	const username = JSON.parse(getCookie(USERNAME)?.toString() ?? '') ; 
	console.log(username);
	const [isBreakFirst, setIsBreakFirst] = useState(false);
	const [isLunch, setIsLunch] = useState(false);
	const [isDiner, setIsDiner] = useState(false);

	const [totals, setTotals] = useState({
		sang: 0,
		trua: 0,
		chieu: 0,
	});

	const [values, setValues] = useState({
		sang: {
			quantity30000: 0,
			quantity50000: 0,
		},
		trua: {
			quantity30000: 0,
			quantity50000: 0,
		},
		chieu: {
			quantity30000: 0,
			quantity50000: 0,
		},
	});

	const updateTotal = () => {
		let totalAmount = 0;
		if (isBreakFirst) {
			totalAmount += values.sang.quantity30000 * 30000;
		}
		if (isLunch) {
			totalAmount += values.sang.quantity30000 * 50000;
		}
		if(isDiner){

		}
	};

	const onFinish = () => {
		console.log('Order Form Values:', values);
	};

	return (
		<div className='container mx-auto mt-8 p-6'>
			<h2 className='mb-8 text-center text-3xl font-semibold'>Order Form</h2>

			<div className='flex w-72'>
				<label className='text-nowrap'> Tên cty:</label>
				<Input
					className=''
					readOnly
					value={username}
					placeholder='VD: Cty cổ phần ABC'
				/>
			</div>
			<div className='flex w-72'>
				<label className='text-nowrap'> Tên cty:</label>
				<Input
					className=''
					readOnly
					placeholder='VD: Cty cổ phần ABC'
				/>
			</div>			
			<div className='flex w-72'>
				<label className='text-nowrap'> Tên cty:</label>
				<Input
					className=''
					readOnly
					placeholder='VD: Cty cổ phần ABC'
				/>
			</div>			
			<div className='flex w-72'>
				<label className='text-nowrap'> Tên cty:</label>
				<Input
					className=''
					readOnly
					placeholder='VD: Cty cổ phần ABC'
				/>
			</div>			
			<div className='border'>
				<div className='mb-2 flex items-center justify-between border-b px-2 pb-2'>
					<p className='flex-1'>Ca ăn</p>
					<p className='shrink-0 grow-0 basis-80'>Thứ</p>
					<p className='shrink-0 grow-0 basis-80'>Loạt Suất ăn và số lượng</p>
					<p className='shrink-0 grow-0 basis-80'>Tổng tiền</p>
				</div>

				<div className='flex items-center justify-between px-2'>
					<Checkbox
						onChange={(e) => {
							setIsBreakFirst(e.target.checked);
						}}
					>
						{' '}
						Suất ăn sáng
					</Checkbox>
					<div className='shrink-0 grow-0 basis-80'>
						<p>món 1</p>
						<p>món 2</p>
					</div>
					<div className='flex shrink-0 grow-0 basis-80 flex-col justify-center gap-2'>
						<div className='flex'>
							<p> Suất 30k</p>
							<InputNumber
								min={0}
								value={values.sang.quantity30000}
								onChange={(value) => {
									setTotals((prev) => ({ ...prev, sang: values.sang.quantity50000 * 50000 + (value ?? 0) * 30000 }));
									setValues((prev) => ({ ...prev, sang: { ...prev.sang, quantity30000: value ?? 0 } }));
								}}
								placeholder='Số lượng'
								style={{ marginLeft: '10px' }}
							/>
						</div>
						<div className='flex'>
							<p> Suất 50k</p>
							<InputNumber
								min={0}
								value={values.sang.quantity50000}
								onChange={(value) => {
									if (value) {
										setTotals((prev) => ({ ...prev, sang: values.sang.quantity30000 * 30000 + value * 50000 }));
										setValues((prev) => ({ ...prev, sang: { ...prev.sang, quantity50000: value } }));
									}
								}}
								placeholder='Số lượng'
								style={{ marginLeft: '10px' }}
							/>
						</div>
					</div>
					<div className='shrink-0 grow-0 basis-80'>
						<h2 className='font-semibold'>{totals.sang} VND</h2>
					</div>
				</div>
				<div className='flex items-center justify-between px-2'>
					<Checkbox> Suất ăn sáng</Checkbox>
					<div className='shrink-0 grow-0 basis-80'>
						<p>món 1</p>
						<p>món 2</p>
					</div>
					<div className='flex shrink-0 grow-0 basis-80 flex-col justify-center gap-2'>
						<div className='flex'>
							<p> Suất 30k</p>
							<InputNumber
								min={0}
								value={values.trua.quantity30000}
								onChange={(value) => {
									if (value) {
										setTotals((prev) => ({ ...prev, trua: values.trua.quantity50000 * 50000 + value * 30000 }));
										setValues((prev) => ({ ...prev, trua: { ...prev.trua, quantity30000: value } }));
									}
								}}
								placeholder='Số lượng'
								style={{ marginLeft: '10px' }}
							/>
						</div>
						<div className='flex'>
							<p> Suất 50k</p>
							<InputNumber
								min={0}
								value={values.trua.quantity50000}
								onChange={(value) => {
									if (value) {
										setTotals((prev) => ({ ...prev, trua: values.trua.quantity30000 * 30000 + value * 50000 }));
										setValues((prev) => ({ ...prev, trua: { ...prev.trua, quantity50000: value } }));
									}
								}}
								placeholder='Số lượng'
								style={{ marginLeft: '10px' }}
							/>
						</div>
					</div>
					<div className='shrink-0 grow-0 basis-80'>
						<h2 className='font-semibold'>{totals.trua} VND</h2>
					</div>
				</div>
				<div className='flex items-center justify-between px-2'>
					<Checkbox> Suất ăn sáng</Checkbox>
					<div className='shrink-0 grow-0 basis-80'>
						<p>món 1</p>
						<p>món 2</p>
					</div>
					<div className='flex shrink-0 grow-0 basis-80 flex-col justify-center gap-2'>
						<div className='flex'>
							<p> Suất 30k</p>
							<InputNumber
								min={0}
								value={values.chieu.quantity30000}
								onChange={(value) => {
									if (value) {
										setTotals((prev) => ({ ...prev, chieu: values.chieu.quantity50000 * 50000 + value * 30000 }));
										setValues((prev) => ({ ...prev, chieu: { ...prev.chieu, quantity30000: value } }));
									}
								}}
								placeholder='Số lượng'
								style={{ marginLeft: '10px' }}
							/>
						</div>
						<div className='flex'>
							<p> Suất 50k</p>
							<InputNumber
								min={0}
								value={values.chieu.quantity50000}
								onChange={(value) => {
									if (value) {
										setTotals((prev) => ({ ...prev, chieu: values.chieu.quantity30000 * 30000 + value * 50000 }));
										setValues((prev) => ({ ...prev, chieu: { ...prev.chieu, quantity50000: value } }));
									}
								}}
								placeholder='Số lượng'
								style={{ marginLeft: '10px' }}
							/>
						</div>
					</div>
					<div className='shrink-0 grow-0 basis-80'>
						<h2 className='font-semibold'>{totals.chieu} VND</h2>
					</div>
				</div>
				<div className='mt-2 flex items-center justify-between border-t px-2 pb-2 pt-2'>
					<p className='flex-1'>Tổng tiền:</p>
					<p className='shrink-0 grow-0 basis-52'></p>
					<p className='shrink-0 grow-0 basis-52'></p>
					<p className='shrink-0 grow-0 basis-52 font-semibold'>{totals.sang + totals.trua + totals.chieu} VND</p>
				</div>
			</div>

			<div className='mt-4'>
				<Input.TextArea
					placeholder='Ghi chú'
					rows={6}
					style={{ width: '100%' }}
				/>
			</div>

			<Button
				type='primary'
				htmlType='submit'
				className='mt-4 w-full uppercase'
				onClick={()=>{
					onFinish();
				}}
			>
				Gửi
			</Button>
		</div>
	);
};
