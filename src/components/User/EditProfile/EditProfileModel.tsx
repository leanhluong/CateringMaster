import React, { useEffect, useState } from 'react';
import { Avatar, Button, Form, Input, Modal, Upload, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';
import { getCookie } from 'cookies-next';

interface EditProfileModalProps {
	isVisible: boolean;
	onClose: () => void;
}

const EditProfileModal = ({ isVisible, onClose }: EditProfileModalProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const [avatar, setAvatar] = useState('/images/user.jpg');
	const [form] = Form.useForm();
	const getRoleType = getCookie('roleType')?.toString() ?? '';

	const fetchProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile');
			const profileData = response.data.object;
			form.setFieldsValue(profileData); // Đổ dữ liệu vào form
			setAvatar(profileData.avatar || '/images/user.jpg'); // Set avatar nếu có
		} catch (error) {
			message.error('Không thể tải thông tin người dùng.');
		}
	};

	const handleSave = async () => {
		try {
			const values = await form.validateFields();
			const response = await axiosInstance.put('/User/UpdateProfile', {
				...values,
			});
			if (response.data.statusCode === 200) {
				message.success('Cập nhật thông tin thành công!');
				setIsEditing(false);
				onClose();
			} else {
				message.error('Cập nhật thất bại!');
			}
		} catch (error) {
			message.error('Đã xảy ra lỗi khi lưu thông tin.');
		}
	};

	// Xử lý upload ảnh đại diện
	const handleUpload = (info: any) => {
		if (info.file.status === 'done') {
			setAvatar(URL.createObjectURL(info.file.originFileObj));
			message.success('Đổi ảnh đại diện thành công!');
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
				<Form.Item label='Avatar'>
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
					<Input disabled={!isEditing} />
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
