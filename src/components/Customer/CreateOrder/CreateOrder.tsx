'use client';

import { Button, Checkbox, Flex, Form, Input, InputNumber, Table } from 'antd';
import { cloneDeep } from 'lodash';
import { useState, useEffect } from 'react';
import { FALSE } from 'sass';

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
	const [isBreakFirst, setIsBreakFirst]  = useState(false)
	const [isLunch, setIsLunch]  = useState(false)
	const [isDiner, setIsDiner]  = useState(false)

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





	const onFinish = (values: OrderFormValues) => {
		console.log('Order Form Values:', values);
	};

	return (
		<div className='container mx-auto mt-8 p-6'>
			<h2 className='mb-8 text-center text-3xl font-semibold'>Order Form</h2>

			<Form
				name='order'
				onFinish={onFinish}
				layout='horizontal'
				className='order-form'
			>
				<Form.Item
					name='companyName'
					label='Tên CT'
					rules={[{ required: true, message: 'Vui lòng nhập tên công ty!' }]}
					initialValue={order?.companyName}
				>
					<Input placeholder='VD: Cty cổ phần ABC' />
				</Form.Item>

				<Form.Item
					name='representative'
					label='Người đại diện'
					rules={[{ required: true, message: 'Vui lòng nhập tên người đại diện!' }]}
					initialValue={order?.representative}
				>
					<Input placeholder='Người đại diện' />
				</Form.Item>

				<Form.Item
					name='taxCode'
					label='Mã số thuế'
					rules={[{ required: true, message: 'Vui lòng nhập mã số thuế!' }]}
					initialValue={order?.taxCode}
				>
					<Input placeholder='Mã số thuế' />
				</Form.Item>

				<Form.Item
					name='address'
					label='Địa chỉ'
					rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
					initialValue={order?.address}
				>
					<Input placeholder='Địa chỉ' />
				</Form.Item>
				<div className='border'>
					<div className='mb-2 flex items-center justify-between border-b px-2 pb-2'>
						<p className='flex-1'>Ca ăn</p>
						<p className='shrink-0 grow-0 basis-80'>Thứ</p>
						<p className='shrink-0 grow-0 basis-80'>Loạt Suất ăn và số lượng</p>
						<p className='shrink-0 grow-0 basis-80'>Tổng tiền</p>
					</div>

					<div className='flex items-center justify-between px-2'>
						<Form.Item className='flex-1'>
							<Checkbox onChange={(e)=> {
								setIsBreakFirst(e.target.checked)
							}}> Suất ăn sáng</Checkbox>
						</Form.Item>
						<div className='shrink-0 grow-0 basis-80'>
							<p>món 1</p>
							<p>món 2</p>
						</div>
						<div className='flex shrink-0 grow-0 basis-80 flex-col justify-center gap-2'>
							<Form.Item style={{ marginBottom: 0, display: 'flex' }}>
								<div className='flex'>
									<p> Suất 30k</p>
									<InputNumber
										min={0}
										value={values.sang.quantity30000}
										onChange={(value) => {
												setTotals((prev) => ({ ...prev, sang: values.sang.quantity50000 * 50000 + (value??0) * 30000 }));
												setValues((prev) => ({ ...prev, sang: { ...prev.sang, quantity30000: (value??0) } }));
											
										}}
										placeholder='Số lượng'
										style={{ marginLeft: '10px' }}
									/>
								</div>
							</Form.Item>
							<Form.Item style={{ marginBottom: 0 }}>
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
							</Form.Item>
						</div>
						<div className='shrink-0 grow-0 basis-80'>
							<h2 className='font-semibold'>{totals.sang} VND</h2>
						</div>
					</div>
					<div className='flex items-center justify-between px-2'>
						<Form.Item className='flex-1'>
							<Checkbox> Suất ăn sáng</Checkbox>
						</Form.Item>
						<div className='shrink-0 grow-0 basis-80'>
							<p>món 1</p>
							<p>món 2</p>
						</div>
						<div className='flex shrink-0 grow-0 basis-80 flex-col justify-center gap-2'>
							<Form.Item style={{ marginBottom: 0, display: 'flex' }}>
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
							</Form.Item>
							<Form.Item style={{ marginBottom: 0 }}>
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
							</Form.Item>
						</div>
						<div className='shrink-0 grow-0 basis-80'>
							<h2 className='font-semibold'>{totals.trua} VND</h2>
						</div>
					</div>
					<div className='flex items-center justify-between px-2'>
						<Form.Item className='flex-1'>
							<Checkbox> Suất ăn sáng</Checkbox>
						</Form.Item>
						<div className='shrink-0 grow-0 basis-80'>
							<p>món 1</p>
							<p>món 2</p>
						</div>
						<div className='flex shrink-0 grow-0 basis-80 flex-col justify-center gap-2'>
							<Form.Item style={{ marginBottom: 0, display: 'flex' }}>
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
							</Form.Item>
							<Form.Item style={{ marginBottom: 0 }}>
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
							</Form.Item>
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
					<Form.Item
						name='notes'
						initialValue={order?.notes}
					>
						<Input.TextArea
							placeholder='Ghi chú'
							rows={6}
							style={{ width: '100%' }}
						/>
					</Form.Item>
				</div>

				<Form.Item>
					<Button
						type='primary'
						htmlType='submit'
						className='mt-4 w-full uppercase'
					>
						Gửi
					</Button>
				</Form.Item>
			</Form>
		</div>
	);
};
