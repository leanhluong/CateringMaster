import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Checkbox, Table, message, DatePicker, InputNumber } from 'antd';
import axiosInstance from '@/api/axiosInstance';

interface MealCate {
	mealCateID: number;
	menuGroupID: number;
	mealCateName: string;
	subMealCate: MealCate[];
}

const EatModal = ({ open, handleModalCancel, idCustomerEdit, onFinish }: any) => {
	const [isLoading, setLoading] = useState(true);
	const [data, setData] = useState<MealCate[]>([]);
	const [form] = Form.useForm();
	const [selectedShifts, setSelectedShifts] = useState<{ [key: number]: boolean }>({});
    const { RangePicker } = DatePicker;

	const handleCheckboxChange = (mealCateID: number, checked: boolean) => {
		setSelectedShifts((prev) => ({ ...prev, [mealCateID]: checked }));
	};

	const getListMealCate = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get('MealShift/GetListMealCate');
			setData(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	const createMealShift = async (formData: any) => {
		try {
			const [startDate, endDate] = formData.dateRange.map((date: any) =>
		        date.format("YYYY-MM-DD")
		    );
			const selectedMealShifts = data
				.filter((mealCate: MealCate) => selectedShifts[mealCate.mealCateID])
				.map((mealCate: MealCate) => ({
					mealCateID: mealCate.mealCateID,
					menuGroupID: mealCate.menuGroupID,
					estimatedQuantity: formData[mealCate.mealCateID]?.quantity,
					price: formData[mealCate.mealCateID]?.price,
				}));

			if (selectedMealShifts.length === 0) {
				message.error('Vui lòng chọn ít nhất một ca ăn');
				return;
			}
			const requestData = {
				customerID: idCustomerEdit,
				startDate: startDate,
				contractCode: formData.contractCode,
				endDate: endDate,
				mealShift: selectedMealShifts,
				notes: '',
			};
			const response = await axiosInstance.post('MealShift/AddMealShiftForCus', requestData);
			if (response?.data?.statusCode === 200) {
				message.success('Tạo ca ăn thành công!');
				onFinish();
				handleModalCancel();
			} else {
				message.error(response?.data?.object);
			}
		} catch (error) {
			console.error('Error:', error);
		}
	};

    useEffect(() => {
		getListMealCate();
	}, []);

	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
			render: (text: string, record: MealCate) => (
				<div>
					<Checkbox
						checked={selectedShifts[record.mealCateID] || false}
						onChange={(e) => handleCheckboxChange(record.mealCateID, e.target.checked)}
					>
						{record.mealCateName}
					</Checkbox>
				</div>
			),
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (_: any, record: MealCate) => (
				<div>
					{selectedShifts[record.mealCateID] && (
						<Form.Item
							name={[record.mealCateID, 'quantity']}
							rules={[{ required: true, message: 'Nhập số lượng' }]}
						>
							<InputNumber
								placeholder='Số lượng'
								formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
							/>
						</Form.Item>
					)}
				</div>
			),
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (_: any, record: MealCate) => (
				<div>
					{selectedShifts[record.mealCateID] && (
						<Form.Item
							name={[record.mealCateID, 'price']}
							rules={[{ required: true, message: 'Nhập giá' }]}
						>
							<InputNumber
								placeholder='Giá'
								formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
							/>
						</Form.Item>
					)}
				</div>
			),
		},
	];

	return (
		<Modal
			title='Tạo ca ăn theo hợp đồng'
			open={open}
			onCancel={handleModalCancel}
			style={{ marginTop: '-80px' }}
			width={800}
			footer={null}
		>
			<Form
				form={form}
				layout='vertical'
				onFinish={createMealShift}
			>
				<div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
					<Form.Item
						name='contractCode'
						rules={[{ required: true, message: 'Vui lòng nhập mã hợp đồng' }]}
						style={{ flex: '1' }}
					>
						<Input
							placeholder='Nhập mã hợp đồng'
							style={{ width: '30%' }}
						/>
					</Form.Item>
					<Form.Item
						name='dateRange'
						rules={[{ required: true, message: 'Vui lòng chọn ngày bắt đầu và kết thúc' }]}
					>
						<RangePicker
							format='YYYY-MM-DD'
							style={{ width: '100%' }}
						/>
					</Form.Item>
				</div>
				<Table
					columns={columns}
					dataSource={data}
					rowKey='mealCateID'
					pagination={false}
					loading={isLoading}
					bordered
				/>
				<div
					className='flex justify-end gap-6'
					style={{ marginTop: 16 }}
				>
					<Button onClick={handleModalCancel}>Hủy</Button>
					<Button
						htmlType='submit'
						type='primary'
					>
						Tạo
					</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default EatModal;
