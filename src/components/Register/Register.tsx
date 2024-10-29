'use client';

import { Button, Form, FormProps, Input } from 'antd';
import Image from 'next/image';
import styles from './styles.module.scss';
import Link from 'next/link';

interface FormValues {
	username?: string;
	password?: string;
	repassword?: string;
	remember?: string;
}
export const Register = () => {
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
				<p className='text-center font-semibold'>Sign up here</p>
			</div>

			<Form
				name='basic'
				onFinish={onFinish}
				onFinishFailed={onFinishFailed}
				className={`${styles['login-wrapper']} w-[400px]`}
			>
				<Form.Item<FormValues>
					name='username'
					rules={[{ required: true, message: 'Please input your username!' }]}
					className='dasdas123 w-full'
				>
					<Input
						placeholder='User name'
						className='123123 w-full'
					/>
				</Form.Item>

				<Form.Item<FormValues>
					name='password'
					rules={[{ required: true, message: 'Please input your password!' }]}
				>
					<Input.Password placeholder='Password' />
				</Form.Item>

				<Form.Item<FormValues>
					name='repassword'
					rules={[{ required: true, message: 'Please input your Re-password!' }]}
				>
					<Input.Password placeholder='Re-Password' />
				</Form.Item>

				<Button
					type='primary'
					htmlType='submit'
					className='w-full uppercase text-link'
				>
					Sign up
				</Button>
			</Form>

			<div className='mt-8 text-center'>
					<p>
						You are member?{' '}
						<Link
							href={'/login'}
							className='text-link'
						>
							Login
						</Link>
					</p>
				</div>
		</div>
	);
};
