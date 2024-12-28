import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Select, Button, Avatar, Upload, message } from 'antd';
import { UploadOutlined, SaveOutlined, CloseOutlined, EditOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';

const { Option } = Select;

const UserProfileModal = ({ isVisible, onClose, userId }: any) => {
	const [avatar, setAvatar] = useState('/images/user.jpg');
	const [editMode, setEditMode] = useState(false);
	const [originalData, setOriginalData] = useState({});
	const [form] = Form.useForm();

	const fetchProfile = async () => {
		try {
            const response = await fetcher(`/api/User/ViewUserProfile?UserId=${userId}`, {
				method: 'GET',
			});
			const result = await response.json();
			const profileData = result?.object || {};
			setOriginalData(profileData);
            const formattedBirthday = profileData.birthday ? dayjs(profileData.birthday).format('DD/MM/YYYY') : '';
			form.setFieldsValue({
				...profileData,
                birthday: formattedBirthday,
				sex: profileData.sex === 1 ? 'Nam' : profileData.sex === 0 ? 'Nữ' : 'Không xác định',
			});
			setAvatar(profileData.avatar || '/images/user.jpg');
		} catch (error) {
			message.error('Không thể tải thông tin người dùng.');
		}
	};

	const handleSave = async () => {
		try {
			const values = await form.validateFields();
			const response = await axiosInstance.put('/User/UpdateProfile', {
				...values,
				avatar,
			});
			if (response.data.statusCode === 200) {
				message.success('Cập nhật thông tin thành công!');
				setEditMode(false);
				setOriginalData(values);
			} else {
				message.error('Cập nhật thất bại!');
			}
		} catch (error) {
			message.error('Đã xảy ra lỗi khi lưu thông tin.');
		}
	};

	const handleCancel = () => {
		form.setFieldsValue(originalData);
		setEditMode(false);
	};

	const handleUpload = async (info: any) => {
		if (info.file.status === 'uploading') {
			return;
		}
		if (info.file.status === 'done') {
			const formData = new FormData();
			formData.append('file', info.file.originFileObj);
			try {
				const response = await axiosInstance.post('File/UploadFileCloudinary', formData, {
					headers: {
						'Content-Type': 'multipart/form-data',
					},
				});
				if (response.data?.object) {
					setAvatar(response.data.object);
					message.success('Đổi ảnh đại diện thành công!');
				} else {
					message.error('Tải ảnh lên thất bại!');
				}
			} catch (error) {
				message.error('Có lỗi xảy ra khi tải ảnh!');
			}
		}
	};

	useEffect(() => {
		fetchProfile();
	}, []);

	return (
		<Modal
			title='Thông tin người dùng'
			open={isVisible}
			onCancel={onClose}
			footer={null}
            width='80%'
		>
			<div className='m-6 rounded-lg bg-white p-6 '>
				<div className='flex'>
					<div className='flex w-1/3 flex-col items-center'>
						<Avatar
							size={200}
							src={avatar}
						/>
						{editMode && (
							<Upload
								showUploadList={false}
								onChange={handleUpload}
							>
								<Button
									icon={<UploadOutlined />}
									className='mt-4'
								>
									Thay đổi Ảnh
								</Button>
							</Upload>
						)}
						{/* <Button
							type='dashed'
							className='mt-4'
							onClick={() => setPasswordModalVisible(true)}
						>
							Đổi mật khẩu
						</Button> */}
					</div>

					<div className='ml-8 flex-1'>
						<Form
							form={form}
							layout='vertical'
							disabled={!editMode}
							className='grid grid-cols-2 gap-4'
						>
							<Form.Item
								name='userID'
								label='User ID'
								rules={[{ required: true, message: 'Vui lòng nhập ID!' }]}
							>
								<Input />
							</Form.Item>
							<Form.Item
								name='email'
								label='Email'
								rules={[{ required: true, message: 'Vui lòng nhập email!' }]}
							>
								<Input disabled />
							</Form.Item>

							<Form.Item
								name='fullName'
								label='Full Name'
								rules={[{ required: true, message: 'Vui lòng nhập tên đầy đủ!' }]}
							>
								<Input />
							</Form.Item>
							<Form.Item
								name='birthday'
								label='Ngày sinh'
								rules={[{ required: true, message: 'Vui lòng nhập ngày sinh!' }]}
							>
								<Input />
							</Form.Item>

							<Form.Item
								name='phoneNumber'
								label='Phone Number'
								rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
							>
								<Input />
							</Form.Item>
							<Form.Item
								name='sex'
								label='Giới tính'
							>
								<Select>
									<Select.Option value='1'>Nam</Select.Option>
									<Select.Option value='2'>Nữ</Select.Option>
									<Select.Option value='0'>Không xác định</Select.Option>
								</Select>
							</Form.Item>
							<Form.Item
								name='address'
								label='Địa chỉ'
							>
								<Input />
							</Form.Item>
                            <Form.Item
								name='roleName'
								label='Vai trò'
							>
								<Select>
                                <Select.Option value='2'>Accountan</Select.Option>
									<Select.Option value='3'>Headchef</Select.Option>
									<Select.Option value='4'>Drive</Select.Option>
								</Select>
							</Form.Item>
                            {/* <Form.Item
								name='isActive'
								label='Trạng thái'
							>
								<Select>
									<Select.Option value='2'>Accountan</Select.Option>
									<Select.Option value='3'>Headchef</Select.Option>
									<Select.Option value='4'>Drive</Select.Option>
								</Select>
							</Form.Item> */}
						</Form>

						{!editMode ? (
							<Button
								type='primary'
								icon={<EditOutlined />}
								onClick={() => setEditMode(true)}
							>
								Sửa thông tin người dùng
							</Button>
						) : (
							<div className='flex gap-4'>
								<Button
									type='primary'
									icon={<SaveOutlined />}
									onClick={handleSave}
								>
									Lưu
								</Button>
								<Button
									type='default'
									icon={<CloseOutlined />}
									onClick={handleCancel}
								>
									Huỷ
								</Button>
							</div>
						)}
					</div>
				</div>
			</div>
		</Modal>
	);
};

export default UserProfileModal;
