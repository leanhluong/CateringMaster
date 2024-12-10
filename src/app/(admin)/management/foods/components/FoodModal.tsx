import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Select, message, Image, Upload, Row, Col } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import { CameraOutlined, DeleteOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

const { Option } = Select;

interface ListDishCategory {
	dishCategoryID: string;
	dishCategoryName: string;
}

interface ListIngredient {
	ingredientID: string;
	ingredientName: string;
}

const FoodModal = ({ id, open, handleModalCancel, isView }: any) => {
	const [dishCategory, setDishCategory] = useState<ListDishCategory[]>([]);
	const [ingredient, setIngredient] = useState<ListIngredient[]>([]);
	const [image, setImage] = useState<any>();
	const [form] = Form.useForm();
	const [params, setParams] = useState({ name: '' });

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
			console.log('ingredient', response);

			const formattedData = response.data.object.map((ingredient: any) => ({
				value: ingredient.ingredientID,
				label: ingredient.ingredientName,
			}));
			setIngredient(formattedData);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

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

	const handleChange = (value: string) => {
		setParams({ name: value });
		getListIngredient(value);
	};

	useEffect(() => {
		getListDishCategory();
		getListIngredient(params.name);
	}, [params]);

	const createDish = async (data: any) => {
		try {
			const file = data.coverImage.file;
			const formData = new FormData();
			formData.append('file', file);
			const response2 = await axiosInstance.post('File/UploadFileCloudinary', formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
				},
			});
			const imageUrl = response2.data.object;

			const value2 = {
				DishName: data.name,
				imageUrl: imageUrl,
				catedoryID: data.categoryID,
				ingredients: data.ingredients || [],
			};
            
            console.log("first", value2)
			const response = await axiosInstance.post('Dish/AddNewDish', value2);

			if (response?.data?.statusCode === 200) {
				message.success('Thêm món ăn thành công !');
				handleModalCancel();
			}
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	return (
		<Modal
			title={isView ? 'Xem món ăn' : 'Tạo món ăn'}
			open={open}
			onCancel={handleModalCancel}
			style={{ marginTop: '-80px' }}
			width={800}
			footer={null}
		>
			<Form
				form={form}
				layout='vertical'
				onFinish={createDish}
			>
				<Form.Item
					label='Tên món ăn'
					name='name'
					rules={[{ required: true, message: 'Vui lòng nhập tên món ăn' }]}
				>
					<Input placeholder='Nhập tên món ăn' />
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
						{isView ? null : (
							<Form.Item
								name='coverImage'
								rules={[{ required: !id, message: 'Vui lòng upload ảnh' }]}
							>
								<Upload.Dragger
									className='dragger'
									beforeUpload={(file) => handleBeforeUpload(file)}
									style={{ width: '150px', height: '150px', border: 'none' }}
									accept='image/*'
									multiple={false}
									maxCount={1}
									fileList={[]}
								>
									<CameraOutlined className='fs-20' />
								</Upload.Dragger>
							</Form.Item>
						)}
					</div>
					<div className='w-1/2 pl-2'>
						<Form.Item
							label='Loại món ăn'
							name='categoryID'
							rules={[{ required: true, message: 'Vui lòng chọn loại món ăn' }]}
						>
							<Select
								placeholder='Chọn loại món ăn'
								allowClear
							>
								{dishCategory.map((dis, idx) => (
									<Option
										key={idx}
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
											<Select placeholder='Chọn nguyên liệu'>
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
											>
												<Select.Option value='g'>g</Select.Option>
												<Select.Option value='kg'>kg</Select.Option>
											</Select>
										</Form.Item>
									</Col>

									<Col span={2}>
										<Form.Item>
											<DeleteOutlined onClick={() => remove(name)} />
										</Form.Item>
									</Col>
								</Row>
							))}

							<Form.Item>
								<Button
									className='mt-2'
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
						Tạo
					</Button>
				</div>
			</Form>
		</Modal>
	);
};

export default FoodModal;
