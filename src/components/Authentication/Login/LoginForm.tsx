'use client';

import { login } from '@/api/authentication/login';
import { GoogleOutlined } from '@ant-design/icons';
import { Button, Checkbox, Form, FormProps, Input, message } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from './styles.module.scss';

interface FormValues {
	email?: string;
	password?: string;
	remember?: string;
}

export const LoginForm = () => {
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const [messageApi, contextHolder] = message.useMessage();


	const onFinish: FormProps<FormValues>['onFinish'] = async (values) => {
		try {
			setIsLoading(true);
			const payload = { email: values.email, password: values.password, isRememberPassword: values.remember };
			const responseData = await login(payload);
			console.log(responseData);
			if (responseData?.isOk) {
				await fetch('/api/login', { method: 'post', body: JSON.stringify(responseData) });
				messageApi.success("Login successful! Redirecting to Home page...");

				if(responseData.object.roleType === 1){
					setTimeout(() => {
						router.push('/management/dashboard');
					}, 1500);					
				} else if(responseData.object.roleType === 2){
					setTimeout(() => {
						router.push('/manage_customer/home');
					}, 1500);
				}
				else if(responseData.object.roleType === 3){
					setTimeout(() => {
						router.push('/management_headchef/menu');
					}, 1500);
				}
				else if(responseData.object.roleType === 5){
					setTimeout(() => {
						router.push('/management/dashboard');
					}, 1500);
				}				
				else setTimeout(() => {
					router.push('/manage_customer/home');
					}, 1500);					
			}else {
				messageApi.error(responseData?.object || "Đăng nhập thất bại. Vui lòng thử lại ...");
			  }

		} catch (error) {
			console.log('ERROR: ', error);
			messageApi.error("Nhập sai kiểu email")
		} finally {
			setIsLoading(false);
		}
	};

	const onFinishFailed: FormProps<FormValues>['onFinishFailed'] = (errorInfo) => {
		console.log('Failed:', errorInfo);
	};
	return (
		<div>
			{contextHolder}
			<div className='mb-6'>
				<div className='relative mx-auto aspect-square w-[70%]'>
					<Image
						src={'/images/logo.png'}
						alt=''
						fill
					/>
				</div>
				<p className='text-center font-semibold'>Please login to your account</p>
			</div>

			<Form
				name='basic'
				onFinish={onFinish}
				onFinishFailed={onFinishFailed}
				className={`${styles['login-wrapper']} w-[400px]`}
				//className= 'w-[400px]col-start-9 col-span-8 text-nowrap'
			>
				<Form.Item<FormValues>
					name='email'
					rules={[{ required: true, message: 'Please input your Email!' }]}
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

				<div className='flex w-full justify-between px-10'>
					<Form.Item<FormValues>
						name='remember'
						valuePropName='checked'
						wrapperCol={{ offset: 8, span: 16 }}
					>
						<Checkbox>Remember me</Checkbox>
					</Form.Item>
					<Link href='/forgot-password'>Forgot Password?</Link>
				</div>

				<Button
					type='primary'
					htmlType='submit'
					className='w-full uppercase text-link'
					loading={isLoading}
				>
					Sign in
				</Button>
			</Form>

			<div className='mt-8 text-center'>
				<p>
					Not a member?{' '}
					<Link
						href={'/register'}
						className='text-link'
					>
						Register
					</Link>
				</p>
				<div className='mt-6'>
					<p>
						or sign up with:
						<GoogleOutlined />
					</p>
				</div>
			</div>
		</div>
	);
};
