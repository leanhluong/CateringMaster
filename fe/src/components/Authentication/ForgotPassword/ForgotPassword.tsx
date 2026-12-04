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
			if (responseData?.statusCode === 200) {
				messageApi.success("Đã gửi mã xác minh về eamil, vui lòng kiểm tra lại");
				setTimeout(() => {
					router.push('/resest-password');
				}, 1500);
			}else{
				messageApi.error(responseData?.object || "Có lỗi trong quá trình thực hiện. Vui lòng thử lại.");
			}
		} catch (error) {
			messageApi.error("Có lỗi trong quá trình thực hiện. Vui lòng thử lại.");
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
				Trở về Đăng nhập
			</Button>
			<div className='mb-6'>
				<div className='relative mx-auto aspect-square w-[60%]'>
					<Image
						src={'/images/logo.png'}
						alt=''
						fill
					/>
				</div>
				<p className='text-center text-3xl font-bold italic my-2'>Quên mật khẩu</p>
				<p className='text-center text-sm mt-4 text-gray-500 '>Nhập Email để nhận mã xác minh.</p>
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
					Gửi mã xác minh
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
					Đã có tài khoản ?{' '}
					<Link href={'/login'} className='ml-5'>
						<Button icon={<LoginOutlined />} className="my-2" >Đăng nhập</Button>
					</Link>
				</p>
			</div>
		</div>
	);
};
