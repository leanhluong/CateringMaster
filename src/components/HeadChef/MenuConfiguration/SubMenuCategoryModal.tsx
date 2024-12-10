import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, Table, Select, Button, message, Col, Row } from 'antd';
import fetcher from '@/api/fetcher';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

interface SubMenuCategoryModalProps {
	visible: boolean;
	onOk: (values: any) => void;
	onCancel: () => void;
	isEditing: boolean;
	data?: any;
}

const SubMenuCategoryModal: React.FC<SubMenuCategoryModalProps> = ({ visible, onOk, onCancel, isEditing, data }) => {
	const [form] = Form.useForm();
	const [listCate, setListCate] = useState<any[]>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 0,
	});

	const getCate = async () => {
		try {
			const response = await fetcher(
				`/api/Menu/GetListDishCateByMenuCate?MenuCateID=${params.CategoryID}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setListCate(result?.object || []);
			console.log('data', data);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	useEffect(() => {
		if (visible) {
			getCate();
		}
	}, [visible]);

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

	const handleOk = () => {
		form
			.validateFields()
			.then((values) => {
				const payload = {
					subMenuCateID: data?.subMenuCateID || 0,
					subMenuCateName: values.subMenuCateName,
					minValue: Number(values.minValue),
					maxValue: Number(values.maxValue),
					menuDishCates: values.menuDishCates.map((item: any) => ({
						dishCategoryID: Number(item.dishCategoryID),
						quantity: Number(item.quantity),
						ratio: Number(item.ratio),
					})),
				};
				onOk(payload);
				form.resetFields();
			})
			.catch((error) => {
				message.error('Vui lòng điền đầy đủ thông tin!');
			});
	};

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

				<Row gutter={16}>
					<Col span={12}>
						<Form.Item
							label='Khoảng giá thấp nhất'
							name='minValue'
							rules={[{ required: true, message: 'Vui lòng nhập giá thấp nhất' }]}
						>
							<Input
								placeholder='Nhập giá thấp nhất'
								type='number'
							/>
						</Form.Item>
					</Col>
					<Col span={12}>
						<Form.Item
							label='Khoảng giá cao nhất'
							name='maxValue'
							rules={[{ required: true, message: 'Vui lòng nhập giá cao nhất' }]}
						>
							<Input
								placeholder='Nhập giá cao nhất'
								type='number'
							/>
						</Form.Item>
					</Col>
				</Row>

				<Form.List name='menuDishCates'>
					{(fields, { add, remove }) => (
						<>
							<Row
								gutter={16}
								className='font-bold'
							>
								<Col span={10}>Loại món ăn</Col>
								<Col span={6}>Tỉ lệ (%)</Col>
								<Col span={6}>Số lượng</Col>
								<Col span={2}></Col>
							</Row>

							{fields.map(({ key, name }) => (
								<Row
									key={key}
									gutter={16}
									align='middle'
									className='mb-2 mt-4 items-center'
								>
									<Col span={10}>
										<Form.Item
											name={[name, 'dishCategoryName']}
											rules={[{ required: true, message: 'Vui lòng chọn loại món ăn' }]}
										>
											<Select placeholder='Chọn loại món ăn'>
												{listCate?.map((option) => (
													<Select.Option
														key={option.dishCategoryID}
														value={option.dishCategoryName}
													>
														{option.dishCategoryName}
													</Select.Option>
												))}
											</Select>
										</Form.Item>
									</Col>

									<Col span={6}>
										<Form.Item
											name={[name, 'ratio']}
											rules={[{ required: true, message: 'Vui lòng nhập tỉ lệ' }]}
										>
											<Input
												placeholder='Nhập tỉ lệ'
												type='number'
											/>
										</Form.Item>
									</Col>

									<Col span={6}>
										<Form.Item
											name={[name, 'quantity']}
											rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
										>
											<Input
												placeholder='Nhập số lượng'
												type='number'
											/>
										</Form.Item>
									</Col>

									<Col span={2}>
										<Form.Item>
											<MinusCircleOutlined onClick={() => remove(name)} />
										</Form.Item>
									</Col>
								</Row>
							))}

							<Form.Item>
								<Button
									type='dashed'
									onClick={() => add()}
									block
									icon={<PlusOutlined />}
								>
									Thêm món ăn
								</Button>
							</Form.Item>
						</>
					)}
				</Form.List>
			</Form>
		</Modal>
	);
};

export default SubMenuCategoryModal;
