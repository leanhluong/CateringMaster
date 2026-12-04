import React, { useState } from 'react';
import { Button, Form, Input, Modal, message } from 'antd';
import fetcher from '@/api/fetcher';
import { ENDPOINTS } from '@/api/constants';
import { changePassword } from '@/api/authentication/changePassword';

interface ChangePasswordModalProps {
	isVisible: boolean;
	onClose: () => void;
}

interface ChangePasswordFormValues {
	oldPassword: string;
	password: string;
	rePassword: string;
}

const ChangePasswordModal = ({ isVisible, onClose }: ChangePasswordModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [form] = Form.useForm();
	const [messageApi, contextHolder] = message.useMessage();

	const handleSubmit = async (values: ChangePasswordFormValues) => {
		try {
			setIsLoading(true);

			const payload = {
				oldPassword: values.oldPassword,
				password: values.password,
				rePassword: values.rePassword
			};

			console.log(payload);
			// const response = await fetcher(
			// 	ENDPOINTS.CHANGE_PASSWORD,
			// 	{ method: 'POST', body: JSON.stringify(payload) },
			// 	true,
			// );
			const response = await changePassword(payload)

			if (response?.ok) {
				messageApi.success('Đổi mật khẩu thành công!');
				form.resetFields();
				onClose();
			} else {
				messageApi.error('Đổi mật khẩu thất bại. Vui lòng thử lại.');
			}
		} catch (error) {
			messageApi.error('Đổi mật khẩu thất bại. Vui lòng thử lại.');
		} finally {
			setIsLoading(false);
		}
	};

	const onFinishFailed = (errorInfo: any) => {
		console.log('Failed:', errorInfo);
	};

	return (
		<Modal
			title="Đổi Mật Khẩu"
			open={isVisible}
			onCancel={onClose}
			footer={null}
		>
			{contextHolder}
			<Form
				form={form}
				layout="vertical"
				onFinish={handleSubmit}
				onFinishFailed={onFinishFailed}
			>
				<Form.Item
					name="oldPassword"
					label="Mật khẩu hiện tại"
					rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại!' }]}
				>
					<Input.Password placeholder="Nhập mật khẩu hiện tại" />
				</Form.Item>
				<Form.Item
					name="password"
					label="Mật khẩu mới"
					rules={[
						{ required: true, message: 'Vui lòng nhập mật khẩu mới!' },
						{
							pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
							message: 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt',
						},
					]}
				>
					<Input.Password placeholder="Nhập mật khẩu mới" />
				</Form.Item>
				<Form.Item
					name="rePassword"
					label="Xác nhận mật khẩu mới"
					dependencies={['password']}
					rules={[
						{ required: true, message: 'Vui lòng xác nhận mật khẩu!' },
						({ getFieldValue }) => ({
							validator(_, value) {
								if (!value || getFieldValue('password') === value) {
									return Promise.resolve();
								}
								return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
							},
						}),
					]}
				>
					<Input.Password placeholder="Nhập lại mật khẩu mới" />
				</Form.Item>
				<Form.Item>
					<Button
						type="primary"
						htmlType="submit"
						loading={isLoading}
						className="w-full"
					>
						Xác nhận
					</Button>
				</Form.Item>
			</Form>
		</Modal>
	);
};

export default ChangePasswordModal;
