'use client';
import React, { useEffect, useState } from 'react';
import { Avatar, Button, Form, Input, Select, Upload, message } from 'antd';
import { UploadOutlined, EditOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';
import ChangePasswordModal from '../Authentication/ChangePassword/ChangePasswordModel';

const ProfilePage = () => {
	const [avatar, setAvatar] = useState('/images/user.jpg');
	const [editMode, setEditMode] = useState(false);
	const [originalData, setOriginalData] = useState({});
	const [form] = Form.useForm();
	const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);

	const fetchProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile');
			const profileData = response.data.object;
			setOriginalData(profileData);
			form.setFieldsValue(profileData);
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
				setOriginalData(values); // Cập nhật dữ liệu gốc sau khi lưu
			} else {
				message.error('Cập nhật thất bại!');
			}
		} catch (error) {
			message.error('Đã xảy ra lỗi khi lưu thông tin.');
		}
	};

	const handleCancel = () => {
		form.setFieldsValue(originalData); // Reset form về dữ liệu gốc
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
		<div className='m-6 rounded-lg bg-white p-6 shadow-lg'>
			<div className='flex'>
				<div className='flex w-1/3 flex-col items-center'>
					<h2 className='mb-4 text-2xl font-semibold'>Personal Details</h2>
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
								Change Photo
							</Button>
						</Upload>
					)}
					<Button
						type='dashed'
						className='mt-4'
						onClick={() => setPasswordModalVisible(true)}
					>
						Change Password
					</Button>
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
							rules={[{ required: true, message: 'Please enter your user ID!' }]}
						>
							<Input />
						</Form.Item>
						<Form.Item
							name='fullName'
							label='Full Name'
							rules={[{ required: true, message: 'Please enter your full name!' }]}
						>
							<Input />
						</Form.Item>
						<Form.Item
							name='email'
							label='Email'
							rules={[{ required: true, message: 'Please enter your email!' }]}
						>
							<Input disabled />
						</Form.Item>
						<Form.Item
							name='sex'
							label='Giới tính'
							rules={[{ required: true, message: 'Please enter your username!' }]}
						>
							<Input />
						</Form.Item>

						<Form.Item
							name='phoneNumber'
							label='Phone Number'
							rules={[{ required: true, message: 'Please enter your phone number!' }]}
						>
							<Input />
						</Form.Item>
						<Form.Item
							name='country'
							label='Country'
						>
							<Select>
								<Select.Option value='vietnam'>Vietnam</Select.Option>
								<Select.Option value='usa'>USA</Select.Option>
							</Select>
						</Form.Item>
						<Form.Item
							name='state'
							label='State/Province'
						>
							<Select>
								<Select.Option value='hn'>Hanoi</Select.Option>
								<Select.Option value='hcm'>Ho Chi Minh</Select.Option>
							</Select>
						</Form.Item>
						<Form.Item
							name='zipCode'
							label='ZIP/Postal Code'
						>
							<Input />
						</Form.Item>
					</Form>

					{/* Action Buttons */}
					{!editMode ? (
						<Button
							type='primary'
							icon={<EditOutlined />}
							onClick={() => setEditMode(true)}
						>
							Edit Profile
						</Button>
					) : (
						<div className='flex gap-4'>
							<Button
								type='primary'
								icon={<SaveOutlined />}
								onClick={handleSave}
							>
								Save Changes
							</Button>
							<Button
								type='default'
								icon={<CloseOutlined />}
								onClick={handleCancel}
							>
								Cancel
							</Button>
						</div>
					)}
				</div>
				<ChangePasswordModal
					isVisible={isPasswordModalVisible}
					onClose={() => setPasswordModalVisible(false)}
				/>
			</div>
		</div>
	);
};

export default ProfilePage;
