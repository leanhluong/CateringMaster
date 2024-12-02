import React, { Dispatch, useEffect, useState } from 'react';
import { Avatar, Button, Form, Input, Modal, Select, Upload, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';
import { getCookie } from 'cookies-next';

interface EditProfileModalProps {
	isVisible: boolean;
	onClose: () => void;
	setData: Dispatch<any>;
	SAvatar: Dispatch<any>;
}

const EditProfileModal = ({ isVisible, onClose, setData }: EditProfileModalProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const [avatar, setAvatar] = useState('');
	const [form] = Form.useForm();
	const getRoleType = getCookie('roleType')?.toString() ?? '';

	const fetchProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile');
			const profileData = response.data.object;
			form.setFieldsValue({
				...profileData,
				sex:
					profileData.sex === 1
						? 'Nam'
						: profileData.sex === 0
						? 'Nữ'
						: 'Không xác định', 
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
				setIsEditing(false);
				onClose();

				const dataProfile = { ...values, avatar };
				setData(dataProfile);
			} else {
				message.error('Cập nhật thất bại!');
			}
		} catch (error) {
			message.error('Đã xảy ra lỗi khi lưu thông tin.');
		}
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
		if (isVisible) {
			fetchProfile();
		}
	}, [isVisible]);

	const handleCancel = () => {
		setIsEditing(false);
		onClose();
	};

	return (
		<Modal
			title='Thông Tin Cá Nhân'
			open={isVisible}
			onCancel={handleCancel}
			footer={
				getRoleType !== '1' && [
					<Button
						key='edit'
						type='primary'
						onClick={() => setIsEditing(true)}
						disabled={isEditing}
					>
						Chỉnh sửa
					</Button>,
					<Button
						key='cancel'
						onClick={handleCancel}
					>
						Hủy
					</Button>,
					<Button
						key='save'
						type='primary'
						onClick={handleSave}
						disabled={!isEditing}
					>
						Lưu
					</Button>,
				]
			}
		>
			<Form
				form={form}
				layout='vertical'
			>
				<Form.Item
					name='avatar'
					label='Avatar'
				>
					<Avatar
						size={64}
						src={avatar}
					/>
					{isEditing && (
						<Upload
							showUploadList={false}
							onChange={handleUpload}
						>
							<Button icon={<UploadOutlined />}>Chọn ảnh</Button>
						</Upload>
					)}
				</Form.Item>
				<Form.Item
					name='email'
					label='email'
					rules={[{ required: true, message: 'Vui lòng nhập Email!' }]}
				>
					<Input readOnly disabled={!isEditing} />
				</Form.Item>
				<Form.Item
					name='fullName'
					label='Tên'
					rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}
				>
					<Input disabled={!isEditing} />
				</Form.Item>
				<Form.Item
					name='address'
					label='Địa chỉ'
				>
					<Input disabled={!isEditing} />
				</Form.Item>
				<Form.Item
					name='sex' 
					label='Giới tính'
				>
					<Select
						defaultValue={form.getFieldValue('sex')}
						disabled={!isEditing}
					>
						<Select.Option value="1">Nam</Select.Option>
						<Select.Option value="2">Nữ</Select.Option>
						<Select.Option value="0">Không xác định</Select.Option>
					</Select>
				</Form.Item>
				<Form.Item
					name='phoneNumber'
					label='Số điện thoại'
					rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
				>
					<Input disabled={!isEditing} />
				</Form.Item>
			</Form>
		</Modal>
	);
};

export default EditProfileModal;
