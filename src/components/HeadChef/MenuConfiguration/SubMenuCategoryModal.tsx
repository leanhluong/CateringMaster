import React, { useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Table, Select, Button, message } from 'antd';
import fetcher from '@/api/fetcher';

interface SubMenuCategoryModalProps {
	visible: boolean;
	onOk: (values: any) => void;
	onCancel: () => void;
	isEditing: boolean;
	data?: any;
}

const SubMenuCategoryModal: React.FC<SubMenuCategoryModalProps> = ({ visible, onOk, onCancel, isEditing, data }) => {
	const [form] = Form.useForm();

	useEffect(() => {
		if (data) {
			form.setFieldsValue({
				subMenuCateName: data.subMenuCateName,
				minValue: data.minValue,
				maxValue: data.maxValue,
				menuDishCates: data.menuDishCates,
			});
		}
	}, [data, form]);

	const handleOk = async (value: any) => {
		form.validateFields().then((values) => {
			onOk(values);			
		});
	};

	const columns = [
		{
			title: 'Loại món ăn',
			dataIndex: 'dishCategoryName',
			key: 'dishCategoryName',
			render: (_: any, record: any) => (
				<Select
					defaultValue={record.dishCategoryName}
					style={{ width: '100%' }}
				>
					<Select.Option value='Món mặn chính'>Món mặn chính</Select.Option>
					<Select.Option value='Món mặn phụ'>Món mặn phụ</Select.Option>
					<Select.Option value='Món canh'>Món canh</Select.Option>
					<Select.Option value='Món rau (xào/luộc)'>Món rau (xào/luộc)</Select.Option>
					<Select.Option value='Cơm'>Cơm</Select.Option>
				</Select>
			),
		},
		{
			title: 'Tỉ lệ (%)',
			dataIndex: 'ratio',
			key: 'ratio',
			render: (_: any, record: any) => (
				<Form.Item
					name={['menuDishCates', record.key, 'ratio']}
					initialValue={record.ratio}
				>
					<InputNumber
						style={{ width: '100%' }}
						min={0}
						max={1}
						step={0.01}
                        
					/>
				</Form.Item>
			),
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			render: (_: any, record: any) => (
				<Form.Item
					name={['menuDishCates', record.key, 'quantity']}
					initialValue={record.quantity}
				>
					<InputNumber
						style={{ width: '100%' }}
						min={1}
					/>
				</Form.Item>
			),
		},
	];

	return (
		<Modal
			title={isEditing ? 'Sửa loại món ăn' : 'Tạo loại món ăn'}
			open={visible}
			onOk={handleOk}
			onCancel={onCancel}
			okText={isEditing ? 'Cập nhật' : 'Tạo mới'}
		>
			<Form
				form={form}
				layout='vertical'
			>
				<Form.Item
					label='Tên loại món ăn'
					name='subMenuCateName'
					rules={[{ required: true, message: 'Vui lòng nhập tên loại món ăn' }]}
				>
					<Input />
				</Form.Item>

				<Form.Item label='Khoảng giá'>
					<Input.Group compact>
						<Form.Item
							name='minValue'
							noStyle
							rules={[{ required: true, message: 'Vui lòng nhập từ giá' }]}
						>
							<InputNumber
								style={{ width: '48%' }}
								placeholder='Từ giá'
								min={0}
							/>
						</Form.Item>
						<span className='mx-2'>~</span>
						<Form.Item
							name='maxValue'
							noStyle
							rules={[{ required: true, message: 'Vui lòng nhập đến giá' }]}
						>
							<InputNumber
								style={{ width: '48%' }}
								placeholder='Đến giá'
								min={0}
							/>
						</Form.Item>
					</Input.Group>
				</Form.Item>

				<Table
					dataSource={data?.menuDishCates?.map((item: any, index: any) => ({ ...item, key: index })) || []}
					columns={columns}
					pagination={false}
					bordered
				/>
			</Form>
		</Modal>
	);
};

export default SubMenuCategoryModal;
