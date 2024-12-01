import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Checkbox, Table, message, DatePicker } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

const EditCustomerModal = ({ isVisible, onClose, idCustomerEdit, onUpdate }: any) => {
	const [isLoading, setLoading] = useState(true);
	const [mealShifts, setMealShifts] = useState([]);
	const [data, setData] = useState<any>();
	const [form] = Form.useForm();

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
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (idCustomerEdit) {
			getDetailMealShift();
		}
	}, [idCustomerEdit]);

	const updateMealShift = async (values: any) => {
		try {
		    const [startDate, endDate] = values.dateRange.map((date: any) =>
		        date.format("YYYY-MM-DD")
		    );
		    const payload = {
		        contractID: data?.contractID,
		        contractCode: values.contractCode,
		        startDate,
		        endDate,
		        mealShift: mealShifts.map((shift: any) => ({
		            mealCateID: shift.mealCateID,
		            menuGroupID: shift.menuGroupID,
		            estimatedQuantity: values[shift.mealCateID]?.quantity || shift.estimatedQuantity,
		            price: values[shift.mealCateID]?.price || shift.price,
		        })),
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
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (_: any, record: any) => (
				<Form.Item
					name={[record.mealCateID, 'quantity']}
					initialValue={record.estimatedQuantity}
					rules={[{ required: true, message: 'Nhập số lượng' }]}
				>
					<Input
						type='number'
						placeholder='Số lượng'
					/>
				</Form.Item>
			),
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (_: any, record: any) => (
				<Form.Item
					name={[record.mealCateID, 'price']}
					initialValue={record.price}
					rules={[{ required: true, message: 'Nhập giá' }]}
				>
					<Input
						type='number'
						placeholder='Giá'
					/>
				</Form.Item>
			),
		},
	];

	return (
		<Modal
			title='Chỉnh sửa ca ăn theo hợp đồng'
			open={isVisible}
			onCancel={onClose}
			width={800}
			footer={null}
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
					dataSource={mealShifts}
					rowKey='mealCateID'
					pagination={false}
					loading={isLoading}
					bordered
				/>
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
