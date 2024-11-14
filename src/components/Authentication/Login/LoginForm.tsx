'use client';

import { login } from '@/api/authentication/login';
import { GoogleOutlined, LoginOutlined } from '@ant-design/icons';
import { Button, Checkbox, Form, FormProps, Input, message } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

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
			messageApi.error("Email hoặc mật khẩu không chính xác, vui lòng kiểm tra lại ....")
		} finally {
			setIsLoading(false);
		}
	};

	const onFinishFailed: FormProps<FormValues>['onFinishFailed'] = (errorInfo) => {
		console.log('Failed:', errorInfo);
	};
	return (
		<div className="mt-20 p-8 min-w-sm mx-auto bg-white shadow-lg rounded-lg">
			{contextHolder}
			<div className='mb-6'>
				<div className='relative mx-auto aspect-square w-[50%]'>
					<Image
						src={'/images/logo.png'}
						alt=''
						fill
					/>
				</div>
				<p className='text-center text-4xl font-bold italic mt-4'>Login</p>
			</div>

			<Form
				layout="vertical"
				name='basic'
				onFinish={onFinish}
				onFinishFailed={onFinishFailed}
				className= 'w-[500px] text-nowrap'
			>
				<Form.Item<FormValues>
					name='email'
					label='Email'
					rules={[
						{ required: true, message: 'Please input your Email!' },
						{ type: 'email', message: 'The input is not valid E-mail!'}
					]}
					className='dasdas123 w-full'
				>
					<Input
						placeholder='Email'
						className='123123 w-full'
					/>
				</Form.Item>

				<Form.Item<FormValues>
					name='password'
					label='Password'
					rules={[{ required: true, message: 'Please input your password!' }]}
				>
					<Input.Password placeholder='Password' />
				</Form.Item>

				<div className='flex w-full justify-between px-3'>
					<Form.Item<FormValues>
						name='remember'
						valuePropName='checked'
						//wrapperCol={{ offset: 8, span: 16 }}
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
					shape="round"
				>
					Sign in
				</Button>
			</Form>

			<div className='mt-8 text-center'>
				<p>
					Don’t have any account ? 
					<Link
						href={'/register'}
						className='ml-5'
					>
						<Button icon={<LoginOutlined />} className="mt-2" >Register</Button>
					</Link>
				</p>
				<div className='mt-2'>
					<p>or sign in with:</p>
					<Button icon={<GoogleOutlined />} className="mt-2" shape="round">Google</Button>
				</div>
			</div>
		</div>
	);
};
