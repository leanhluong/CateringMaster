'use client';

import { Button, Form, Input, Select } from 'antd';
import { FormProps } from 'antd/lib';
import styles from './style.module.scss';
import { SectionTitle } from '../../ui/SectionTitle';
import Image from 'next/image';

interface FormValues {
	name?: string;
	email?: string;
	phone?: string;
	service?: string;
	content?: string;
}

export const Contact = () => {
	const onFinish: FormProps<FormValues>['onFinish'] = (values) => {
		console.log('Form Values:', values);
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

					<div className='mt-3 flex'>
						<Form
							onFinish={onFinish}
							style={{ width: '100%', display: 'flex', gap: 10, flexDirection: 'column' }}
						>
							<Form.Item<FormValues>
								name='name'
								rules={[{ required: true, message: 'name!' }]}
							>
								<Input placeholder='Name' />
							</Form.Item>

							<div
								className='flex'
								style={{ gap: 10 }}
							>
								<Form.Item<FormValues>
									name='phone'
									rules={[{ required: true, message: 'Phone' }]}
									className='flex-1'
								>
									<Input placeholder='Phone' />
								</Form.Item>
								<Form.Item<FormValues>
									name='email'
									rules={[{ required: true, message: 'Email' }]}
									className='flex-1'
								>
									<Input placeholder='Email' />
								</Form.Item>
							</div>

							<Form.Item name='service'>
								<Select placeholder={'Dịch vụ cần hỗ trợ *'}>
									<Select.Option value='order'>Dat mon</Select.Option>
									<Select.Option value='advisory'>Tu van</Select.Option>
								</Select>
							</Form.Item>

							<Form.Item<FormValues>
								name='content'
								rules={[{ required: true, message: 'Concontent' }]}
								className='flex-1'
							>
								<Input.TextArea placeholder='Concontent' />
							</Form.Item>

							<div>
								<Button
									htmlType='submit'
									type='primary'
								>
									Liên hệ
								</Button>
							</div>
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
