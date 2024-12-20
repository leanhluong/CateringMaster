'use client';

import { Button, Form, FormProps, Input, message } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { forgotPassword } from '@/api/authentication/forgotPassword';
import { useRouter } from 'next/navigation';
import { ArrowLeftOutlined, LoginOutlined } from '@ant-design/icons';

interface FormValues {
	email?: string;
}

export const ForgotPassword = () => {
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const [messageApi, contextHolder] = message.useMessage();

	const onFinish: FormProps<FormValues>['onFinish'] = async (values) => {
		try {
			setIsLoading(true);
			const payload = { email: values.email };

			const responseData = await forgotPassword(payload);
			console.log("API Response:", responseData); 
				messageApi.success("Password reset email sent!...");
				setTimeout(() => {
					router.push('/resest-password');
				}, 1500);
		} catch (error) {
			messageApi.error("An error occurred. Please try again.");
			console.error("Forgot Password Error:", error);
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
			<Button
				type="link"
				icon={<ArrowLeftOutlined />}
				onClick={() => router.push('/login')}
				className="absolute mb-2 text-blue-500"
			>
				Back to Login
			</Button>
			<div className='mb-6'>
				<div className='relative mx-auto aspect-square w-[60%]'>
					<Image
						src={'/images/logo.png'}
						alt=''
						fill
					/>
				</div>
				<p className='text-center text-3xl font-bold italic my-2'>Resest Password</p>
				<p className='text-center text-sm mt-4 text-gray-500 '>Enter your email address to receive a password reset link.</p>
			</div>
			<Form
				layout='vertical'
				onFinish={onFinish}
				onFinishFailed={onFinishFailed}
				className={`w-[400px]`}
			>
				<Form.Item
					name='email'
					label='Email'
					rules={[
						{ required: true, message: 'Please input your email!' },
						{ type: 'email', message: 'The input is not a valid E-mail!' },
					]}
				>
					<Input placeholder='Email' />
				</Form.Item>
				<Button
					type='primary'
					htmlType='submit'
					className='w-full text-link'
					loading={isLoading}
				>
					Send password resest link
				</Button>
			</Form>
			<div className='mt-8 text-center'>
				{/* <p>
					Not a member ?{' '}
					<Link href={'/register'} className='ml-5'>
                    <Button icon={<LoginOutlined />} className="my-2" >Register</Button>
					</Link>
				</p>
				<p> OR </p> */}
				<p>
					Already a member ?{' '}
					<Link href={'/login'} className='ml-5'>
					<Button icon={<LoginOutlined />} className="my-2" >Login</Button>
					</Link>
				</p>
			</div>
		</div>
	);
};
