import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Select, message, Image, Upload, Row, Col, InputNumber } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import { CameraOutlined, DeleteOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import fetcher from '@/api/fetcher';

const { Option } = Select;

interface ListDishCategory {
	dishCategoryID: string;
	dishCategoryName: string;
}

interface ListIngredient {
	ingredientID: string;
	ingredientName: string;
}

const FoodModal = ({ DishID, open, handleModalCancel, isEdit }: any) => {
	const [dishCategory, setDishCategory] = useState<ListDishCategory[]>([]);
	const [ingredient, setIngredient] = useState<ListIngredient[]>([]);
	const [image, setImage] = useState<any>();
	const [data, setData] = useState<any>();
	const [form] = Form.useForm();
	const [params, setParams] = useState({ name: '' });
	const [editable, setEditable] = useState(true);

	const getFoodDetails = async () => {
		try {
			const response = await fetcher(`/api/Dish/GetDetailDish?DishID=${DishID}`, {
				method: 'GET',
			});
			const result = await response.json();
			setData(result?.object || {});

			form.setFieldsValue({
				dishName: result?.object?.dishName,
				dishCategoryID: result?.object?.dishCategoryName,
				dishPrice: result?.object?.dishPrice,
				ingredients: result?.object?.ingredients || [],
			});
			setImage(result?.object?.imageUrl);
		} catch (error) {
			console.error('Error', error);
		}
	};

	useEffect(() => {
		if (open && isEdit) {
			setEditable(false);
			getFoodDetails();
		} else {
			setEditable(true);
		}
	}, [open, isEdit]);

	const getListDishCategory = async () => {
		try {
			const response = await axiosInstance.get('Dish/GetListDishCategory');
			setDishCategory(response.data.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const getListIngredient = async (searchTerm: string) => {
		try {
			const response = await axiosInstance.get('Dish/GetListIngredient', {
				params: { name: searchTerm },
			});

			const formattedData = response.data.object.map((ingredient: any) => ({
				value: ingredient.ingredientID,
				label: ingredient.ingredientName,
			}));
			setIngredient(formattedData);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	useEffect(() => {
		getListDishCategory();
		getListIngredient(params.name);
	}, [params]);

	const handleBeforeUpload = (img: any) => {
		const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif'];
		const isAllowedType = allowedImageTypes.includes(img.type);
		if (!isAllowedType) {
			message.open({
				content: 'Vui lòng chọn file hình ảnh đúng định dạng (JPG, PNG, GIF).',
				type: 'error',
				style: {
					marginTop: '10vh',
				},
			});
		} else {
			setImage(URL.createObjectURL(img));
		}
		return isAllowedType ? false : Upload.LIST_IGNORE;
	};

	const createOrUpdateDish = async (data: any) => {
		try {
			const file = data.coverImage?.file;
			let imageUrl = image;

			if (file) {
				const formData = new FormData();
				formData.append('file', file);
				const response2 = await axiosInstance.post('File/UploadFileCloudinary', formData, {
					headers: {
						'Content-Type': 'multipart/form-data',
					},
				});
				imageUrl = response2.data.object;
			}

			const payloadAdd = {
				dishName: data.dishName,
				imageUrl,
				dishPrice: data.dishPrice,
				categoryID: data.dishCategoryID,
				ingredients: data.ingredients || [],
			};

			const payloadEdit = {
				dishID: DishID,
				dishName: data.dishName,
				imageUrl,
				dishPrice: data.dishPrice,
				dishCategoryID: data.dishCategoryID,
				ingredients: data.ingredients || [],
			};

			if (isEdit) {
				const response = await axiosInstance.put('Dish/UpdateDish', payloadEdit);
				if (response?.status === 200) {
					message.success('Cập nhật món ăn thành công!');
				} else {
					message.error('Cập nhật món ăn thất bại');
				}
			} else {
				const response = await axiosInstance.post('Dish/AddNewDish', payloadAdd);
				if (response?.status === 200) {
					message.success('Thêm món ăn thành công!');
				} else {
					message.error('Thêm món ăn thất bại');
				}
			}

			handleModalCancel();
		} catch (error) {
			console.error('Error:', error);
			message.error('Có lỗi xảy ra!');
		}
	};

	const toggleEditable = () => {
		setEditable(!editable);
	};

	return (
		<Modal
			title={isEdit ? 'Sửa món ăn' : 'Tạo món ăn'}
			open={open}
			onCancel={handleModalCancel}
			style={{ marginTop: '-80px' }}
			width={800}
			footer={null}
		>
			<Form
				form={form}
				layout='vertical'
				onFinish={createOrUpdateDish}
			>
				<Form.Item
					label='Tên món ăn'
					name='dishName'
					rules={[{ required: true, message: 'Vui lòng nhập tên món ăn' }]}
				>
					<Input
						placeholder='Nhập tên món ăn'
						disabled={!editable}
					/>
				</Form.Item>
				<Form.Item
					label='Giá tiền'
					name='dishPrice'
				>
					<Input
						placeholder='Nhập giá tiền món '
						disabled={!editable}
					/>
				</Form.Item>

				<div
					className='flex justify-between'
					style={{ marginBottom: '20px' }}
				>
					<div
						className='w-1/2 pr-2'
						style={{ display: 'flex', alignItems: 'center' }}
					>
						{!!image && (
							<Image
								src={image}
								alt='logo'
								width={100}
							/>
						)}

						<Form.Item
							name='coverImage'
							rules={[{ required: !DishID, message: 'Vui lòng upload ảnh' }]}
						>
							<Upload.Dragger
								className='dragger'
								beforeUpload={(file) => handleBeforeUpload(file)}
								style={{ width: '150px', height: '150px', border: 'none' }}
								accept='image/*'
								multiple={false}
								maxCount={1}
								fileList={[]}
								disabled={!editable}
							>
								<CameraOutlined className='fs-20' />
							</Upload.Dragger>
						</Form.Item>
					</div>
					<div className='w-1/2 pl-2'>
						<Form.Item
							label='Loại món ăn'
							name='dishCategoryID'
							rules={[{ required: true, message: 'Vui lòng chọn loại món ăn' }]}
						>
							<Select
								placeholder='Chọn loại món ăn'
								allowClear
								disabled={!editable}
							>
								{dishCategory.map((dis) => (
									<Option
										key={dis.dishCategoryID}
										value={dis.dishCategoryID}
									>
										{dis.dishCategoryName}
									</Option>
								))}
							</Select>
						</Form.Item>
					</div>
				</div>

				<Form.List name='ingredients'>
					{(fields, { add, remove }) => (
						<>
							<Row
								gutter={16}
								className='font-bold'
							>
								<Col span={10}>Nhập nguyên liệu</Col>
								<Col span={6}>Số lượng</Col>
								<Col span={6}>Đơn vị</Col>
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
											name={[name, 'ingredientID']}
											rules={[{ required: true, message: 'Vui lòng chọn nguyên liệu' }]}
											className='m-0'
										>
											<Select
												showSearch
												placeholder='Chọn nguyên liệu'
												disabled={!editable}
												onSearch={(value) => getListIngredient(value)}
												filterOption={false}
											>
												{ingredient?.map((option: any) => (
													<Option
														key={option.value}
														value={option.value}
													>
														{option.label}
													</Option>
												))}
											</Select>
										</Form.Item>
									</Col>

									<Col span={6}>
										<Form.Item
											name={[name, 'quantity']}
											rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
											className='m-0'
										>
											<Input
												placeholder='Nhập số lượng'
												type='number'
												min={0}
												disabled={!editable}
											/>
										</Form.Item>
									</Col>

									<Col span={6}>
										<Form.Item
											name={[name, 'unit']}
											rules={[{ required: true, message: 'Vui lòng nhập đơn vị' }]}
											className='m-0'
										>
											<Select
												placeholder='Chọn đơn vị'
												allowClear
												disabled={!editable}
											>
												<Select.Option value='g'>g</Select.Option>
												<Select.Option value='kg'>kg</Select.Option>
											</Select>
										</Form.Item>
									</Col>

									<Col span={2}>
										<Form.Item>
											<DeleteOutlined
												disabled={!editable}
												onClick={() => remove(name)}
											/>
										</Form.Item>
									</Col>
								</Row>
							))}

							<Form.Item>
								<Button
									disabled={!editable}
									className='mt-2'
									type='dashed'
									onClick={() => add()}
									block
									icon={<PlusOutlined />}
								>
									Thêm nguyên liệu
								</Button>
							</Form.Item>
						</>
					)}
				</Form.List>

				{editable === false ? (
					<div className='flex justify-end gap-6'>
						<Button
							className='w-[100px]'
							onClick={toggleEditable}
						>
							Chỉnh sửa
						</Button>
					</div>
				) : (
					<div className='flex justify-end gap-6'>
						<Button
							className='w-[100px]'
							onClick={handleModalCancel}
						>
							Hủy
						</Button>
						<Button
							className='w-[100px]'
							htmlType='submit'
							type='primary'
						>
							{isEdit ? 'Cập nhật' : 'Tạo'}
						</Button>
					</div>
				)}
			</Form>
		</Modal>
	);
};

export default FoodModal;
