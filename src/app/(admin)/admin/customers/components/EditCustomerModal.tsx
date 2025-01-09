import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Checkbox, Table, message, DatePicker, InputNumber } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
//listMealCate
interface MealCate {
	mealCateID: number;
	menuGroupID: number;
	mealCateName: string;
	timeBegin: string;
	timeEnd: string;
}
//data
export interface ListDetailMealShift {
	contractID: string;
	startDate: string;
	endDate: string;
	customerID: string;
	contractCode: string;
	notes: string;
	mealShift: MealShift[];
}
//mealShifts
export interface MealShift {
	mealShiftID: string;
	mealCateID: number;
	menuGroupID: number;
	mealCateName: string;
	estimatedQuantity: number;
	price: number;
}
const EditCustomerModal = ({ isVisible, onClose, idCustomerEdit, onUpdate }: any) => {
	const [isLoading, setLoading] = useState(true);
	const [mealShifts, setMealShifts] = useState<MealShift[]>([]);
	const [data, setData] = useState<any>();
	const [listMealCate, setListMealCate] = useState<MealCate[]>([]);
	const [form] = Form.useForm();
	const [selectedShifts, setSelectedShifts] = useState<{ [key: number]: boolean }>({});

	const handleCheckboxChange = (mealCateID: number, checked: boolean) => {
		setSelectedShifts((prev) => ({ ...prev, [mealCateID]: checked }));
	};
	const getListMealCate = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get('MealShift/GetListMealCate');
			setListMealCate(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	const getDetailMealShift = async () => {
		try {
			const response = await axiosInstance.get('MealShift/GetDetailMealShift', {
				params: { CustomerID: idCustomerEdit },
			});

			const mealData = response?.data?.object || {};
			form.setFieldsValue({
				contractCode: mealData?.contractCode,
				dateRange: [dayjs(mealData?.startDate), dayjs(mealData?.endDate)],
			});
			setData(response?.data?.object);
			setMealShifts(mealData?.mealShift || []);

			const selectedMealShiftIDs = mealData?.mealShift?.map((shift: MealShift) => shift.mealCateID);
			const updatedSelectedShifts: { [key: number]: boolean } = {};
			selectedMealShiftIDs?.forEach((mealCateID: number) => {
				updatedSelectedShifts[mealCateID] = true;
			});
			setSelectedShifts(updatedSelectedShifts); 
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (idCustomerEdit) {
			// Reset trạng thái
			form.resetFields(); // Reset form về trạng thái ban đầu
			setMealShifts([]); // Clear meal shifts cũ
			setSelectedShifts({}); // Reset trạng thái checkbox
			setListMealCate([]); // Clear danh sách các mealCate
	
			// Lấy dữ liệu mới
			getDetailMealShift();
			getListMealCate();
		}
	}, [idCustomerEdit]);

	const updateMealShift = async (values: any) => {
		try {
			const [startDate, endDate] = values.dateRange.map((date: any) => date.format('YYYY-MM-DD'));
			const selectedMealShifts = listMealCate
				.filter((mealCate: MealCate) => selectedShifts[mealCate.mealCateID])
				.map((mealCate: MealCate) => ({
					mealCateID: mealCate.mealCateID,
					menuGroupID: mealCate.menuGroupID,
					estimatedQuantity: values[mealCate.mealCateID]?.quantity,
					price: values[mealCate.mealCateID]?.price,
				}));
			const payload = {
				contractID: data?.contractID,
				contractCode: values.contractCode,
				startDate,
				endDate,
				mealShift: selectedMealShifts,
			};
			const response = await axiosInstance.post('MealShift/UpdateMealShift', payload);
			if (response?.data?.statusCode === 200) {
				message.success('Cập nhật ca ăn thành công!');
				onUpdate();
				onClose();
			} else {
				message.error(response?.data?.object);
			}
		} catch (error) {
			console.error('Error:', error);
		}
	};

	const handleSubmit = (values: any) => updateMealShift(values);

	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
			render: (text: string, record: MealCate) => {
				const mealShift = mealShifts.find((shift) => shift.mealCateID === record.mealCateID);
				return (
					<div>
						<Checkbox
							checked={selectedShifts[record.mealCateID] || false}
							onChange={(e) => handleCheckboxChange(record.mealCateID, e.target.checked)}
						>
							{record.mealCateName}
						</Checkbox>
					</div>
				);
			},
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (_: any, record: MealCate) => {
				const mealShift = mealShifts.find((shift) => shift.mealCateID === record.mealCateID);
				return (
					<div>
						{selectedShifts[record.mealCateID] && (
							<Form.Item
								name={[record.mealCateID, 'quantity']}
								initialValue={mealShift?.estimatedQuantity || 0}
								rules={[{ required: true, message: 'Nhập số lượng' }]}
							>
								<InputNumber
									placeholder='Số lượng'
									formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
								/>
							</Form.Item>
						)}
					</div>
				);
			},
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (_: any, record: MealCate) => {
				const mealShift = mealShifts.find((shift) => shift.mealCateName === record.mealCateName);
				return (
					<div>
						{selectedShifts[record.mealCateID] && (
							<Form.Item
								name={[record.mealCateID, 'price']}
								initialValue={mealShift?.price || 0}
								rules={[{ required: true, message: 'Nhập giá' }]}
							>
								<InputNumber
									placeholder='Giá'
									formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
								/>
							</Form.Item>
						)}
					</div>
				);
			},
		},
	];

	return (
		<Modal
			title='Chỉnh sửa ca ăn theo hợp đồng'
			open={isVisible}
			onCancel={onClose}
			width={800}
			footer={null}
			destroyOnClose
		>
			<Form
				form={form}
				layout='vertical'
				onFinish={handleSubmit}
			>
				<div className='flex justify-between'>
					<Form.Item
						name='contractCode'
						rules={[{ required: true, message: 'Vui lòng nhập mã hợp đồng' }]}
					>
						<Input placeholder='Nhập mã hợp đồng' />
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
					dataSource={listMealCate}
					rowKey='mealCateID'
					pagination={false}
					loading={isLoading}
					bordered
				/>
				{data?.reason && (
					<div className='my-3 mx-5'> 
						Lý do từ chối
						<Input.TextArea placeholder='Ghi chú' value={data?.reason}/>
					</div>
				)}
				<div style={{ marginTop: 16, textAlign: 'right' }}>
					<Button
						onClick={onClose}
						style={{ marginRight: 8 }}
					>
						Hủy
					</Button>
					<Button
						htmlType='submit'
						type='primary'
					>
						Lưu
					</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default EditCustomerModal;
