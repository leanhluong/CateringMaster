'use client';

import { Button, Form, FormProps, Input } from 'antd';
import Image from 'next/image';

interface FormValues {
	email?: string;
}

export const ForgotPassword = () => {
	const onFinish: FormProps<FormValues>['onFinish'] = (values) => {
		console.log('Success:', values);
	};

	const onFinishFailed: FormProps<FormValues>['onFinishFailed'] = (errorInfo) => {
		console.log('Failed:', errorInfo);
	};
	return (
		<div>
			<div className='mb-6'>
				<div className='relative mx-auto aspect-square w-[70%]'>
					<Image
						src={'/images/user/logo.jpg'}
						alt=''
						fill
					/>
				</div>
				<p className='text-center font-semibold'>Please login to your account</p>
			</div>
			<Form
				onFinish={onFinish}
				onFinishFailed={onFinishFailed}
				className={`w-[400px]`}
			>
				<Form.Item
					name='email'
					rules={[{ required: true, message: 'Please input!' }]}
				>
					<Input placeholder='Email' />
				</Form.Item>
				<Button
					type='primary'
					htmlType='submit'
					className='w-full uppercase text-link'
				>
					Send email
				</Button>
			</Form>
		</div>
	);
};
