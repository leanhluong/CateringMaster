'use client';
import { Button, Form, FormProps, Input, message } from 'antd';
import { EnvironmentOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useState } from 'react';
import fetcher from '@/api/fetcher';
import { insertContact } from '@/api/gues/insert_contact';

interface ContactFormValues {
	fullname?: string;
	email?: string;
	phoneNumber?: string;
	address?: string;
	title?: string;
	content?: string;
}

export const ContactForm = () => {
	const [isLoading, setIsLoading] = useState(false);
	const [messageApi, contextHolder] = message.useMessage();
	const [form] = Form.useForm<ContactFormValues>();

	const onFinish: FormProps<ContactFormValues>['onFinish'] = async (values) => {
		try {
			setIsLoading(true);
			const payload = {
				fullname: values.fullname,
				email: values.email,
				phoneNumber: values.phoneNumber,
				address: values.address,
				title: values.title,
				content: values.content
			}
			const responseData = await insertContact(payload)
			if (responseData.ok) {
				messageApi.success("Đã gửi thông tin thành công!");
				form.resetFields();
			}
		} catch (error) {
			messageApi.error("Gửi thông tin thất bại. Vui lòng thử lại.");

		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='container mx-auto p-6'>
			{contextHolder}
			<h2 className='my-4 text-center text-3xl font-semibold'>THÔNG TIN LIÊN HỆ</h2>
			<div className='flex flex-col gap-6 md:flex-row'>
				<div className='w-full md:w-1/2'>
					<div className='mb-4 leading-loose'>
						<p>
							<strong>Công ty TNHH MTV Đầu tư và dịch Vụ An Anh</strong>
						</p>
						<p>
							<strong>- ĐỊA CHỈ -</strong>
						</p>
						<p>Thôn Thượng, Xã Bình Lãng, Huyện Tứ Kỳ, Tỉnh Hải Dương, Việt Nam</p>
						<p>
							<strong>- LIÊN HỆ -</strong>
						</p>
						<p>
							Điện thoại: <span style={{ color: 'red' }}> 0972.650.559/0916552537</span>
						</p>
						<p>Email: AnAnh10490@gmail.com</p>
						<p>
							<strong>- THỜI GIAN MỞ CỬA -</strong>
						</p>
						<p>Thứ 2 -- Chủ nhật: Cả ngày</p>
					</div>
				</div>

				<div className='w-full md:w-1/2'>
					<Form
						name='contact'
						onFinish={onFinish}
						className='contact-form'
					>
						<Form.Item<ContactFormValues>
							name='fullname'
							rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
						>
							<Input placeholder='Họ và tên' />
						</Form.Item>

						<Form.Item<ContactFormValues>
							name='email'
							rules={[
								{ required: true, message: 'Vui lòng nhập email!' },
								{ type: 'email', message: 'Email không hợp lệ!' },
							]}
						>
							<Input
								placeholder='Email'
								prefix={<MailOutlined />}
							/>
						</Form.Item>

						<Form.Item<ContactFormValues>
							name='phoneNumber'
							rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
						>
							<Input
								placeholder='Điện thoại'
								prefix={<PhoneOutlined />}
							/>
						</Form.Item>

						<Form.Item<ContactFormValues>
							name='address'
							rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
						>
							<Input
								placeholder='Địa chỉ'
								prefix={<EnvironmentOutlined />}
							/>
						</Form.Item>

						<Form.Item<ContactFormValues>
							name='title'
							rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
						>
							<Input
								placeholder='Dịch vụ cần tư vấn'
								prefix={<EnvironmentOutlined />}
							/>
						</Form.Item>

						<Form.Item<ContactFormValues>
							name='content'
							rules={[{ required: true, message: 'Vui lòng nhập ghi chú!' }]}
						>
							<Input.TextArea
								placeholder='Ghi chú'
								rows={4}
							/>
						</Form.Item>

						<Button
							type='primary'
							htmlType='submit'
							loading={isLoading}
							className='w-full uppercase'
						>
							Đặt lịch ngay
						</Button>
					</Form>
				</div>
			</div>
			<div className='mt-8'>
				<iframe
					src='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3543.999023252167!2d106.38690977502642!3d20.85264758075305!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31358fbdb35cfc21%3A0x382e2a4ed4a41b91!2zQ8OUTkcgVFkgVE5ISCBN4buYVCBUSMOATkggVknDik4gxJDhuqZVIFTGryBWw4AgROG7ikNIIFbhu6QgQU4gQU5I!5e1!3m2!1svi!2s!4v1736693941259!5m2!1svi!2s'
					width='100%'
					height='400'
					style={{ border: 0 }}
					allowFullScreen
					loading='lazy'
				></iframe>
			</div>
		</div>
	);
};
