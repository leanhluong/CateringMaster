'use client';

import { Button, Form, FormProps, Input, message, Select } from 'antd';
import styles from './style.module.scss';
import { SectionTitle } from '../../ui/SectionTitle';
import Image from 'next/image';
import { MailOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { insertContact } from '@/api/gues/insert_contact';

interface ContactForm {
	fullname?: string;
	email?: string;
	phoneNumber?: string;
	address?: string;
	title?: string;
	content?: string;
}

export const Contact = () => {
	const [isLoading, setIsLoading] = useState(false);
	const [messageApi, contextHolder] = message.useMessage();
	const [form] = Form.useForm<ContactForm>();

	const onFinish: FormProps<ContactForm>['onFinish'] = async (values) => {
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
			if(responseData.ok){
				messageApi.success("Đã gửi thông tin thành công!");	
				form.resetFields();			
			}
		} catch (error) {
			messageApi.error("Gửi thông tin thất bại. Vui lòng thử lại.");

		}finally {
			setIsLoading(false);
		}
	};

	return (
		<div className={`container mt-5 ${styles['contact-section-wrapper']} mx-auto px-4`}>
			<div
				className='flex'
				style={{ gap: 30 }}
			>
				<div
					style={{
						flex: 7,
					}}
					className='py-10'
				>
					<SectionTitle title='Tư Vấn Đặt Dịch Vụ Cơm Công Nghiệp Online' />
					<p className='mt-1'>
						Nếu khách hàng muốn đặt dịch vụ thì hãy liên hệ ngay cho An Anh qua hotline 0784.06.06.68. Hoặc điền thông
						tin tiệc của mình dưới form này. Nhân viên của An Anh sẽ liên hệ và tư vấn ngay cho khách hàng!!!
					</p>

					<div className=" mt-5 w-full">
					<Form
						name="contact"
						onFinish={onFinish}
						className="contact-form"
						style={{ width: '100%', display: 'flex', gap: 5, flexDirection: 'column' }}

					>
						<Form.Item<ContactForm>
							name="fullname"
							rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
						>
							<Input placeholder="Họ và tên" />
						</Form.Item>

						<Form.Item<ContactForm>
							name="email"
							rules={[
								{ required: true, message: 'Vui lòng nhập email!' },
								{ type: 'email', message: 'Email không hợp lệ!' },
							]}
						>
							<Input placeholder="Email" prefix={<MailOutlined />} />
						</Form.Item>

						<Form.Item<ContactForm>
							name="phoneNumber"
							rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
						>
							<Input placeholder="Điện thoại" prefix={<PhoneOutlined />} />
						</Form.Item>

						<Form.Item<ContactForm>
							name="address"
							rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
						>
							<Input placeholder="Địa chỉ" prefix={<EnvironmentOutlined />} />
						</Form.Item>

						<Form.Item<ContactForm>
							name="title"
							rules={[{ required: true, message: 'Vui lòng nhập title!' }]}
						>
							<Input placeholder="Tiêu đề" prefix={<EnvironmentOutlined />} />
						</Form.Item>

						<Form.Item<ContactForm>
							name="content"
							rules={[{ required: true, message: 'Vui lòng nhập ghi chú!' }]}
						>
							<Input.TextArea placeholder="Ghi chú" rows={4} />
						</Form.Item>

						<Button type="primary" htmlType="submit" className="w-full uppercase">
							Đặt lịch ngay
						</Button>
					</Form>
				</div>
				</div>
				<div className='relative flex-[3]'>
					<Image
						src={'/images/user/home/carousels/1.jpeg'}
						alt=''
						fill
						className='object-cover object-left'
					/>
				</div>
			</div>
		</div>
	);
};
