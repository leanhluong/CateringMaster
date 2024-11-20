'use client';

import { Button, Form, FormProps, Input, message } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { register } from '@/api/authentication/register';
import { useRouter } from 'next/navigation';
import { GoogleOutlined, LoginOutlined } from '@ant-design/icons';

interface FormValues {
    username?: string;
    password?: string;
    repassword?: string;
    fullName?: string;
    phoneNumber?: string;
    email?: string;
}

export const Register = () => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();  
	const [messageApi, contextHolder] = message.useMessage();


    const onFinish: FormProps<FormValues>['onFinish'] = async (values) => {
        try {
            setIsLoading(true);
            const payload = {
                username: values.username,
                password: values.password,
                repassword: values.repassword,
                fullName: values.fullName,
                phoneNumber: values.phoneNumber,
                email: values.email,
            };
            const responseData = await register(payload);
            if(responseData?.isOk){
                console.log(responseData);
                messageApi.success("Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...");				
                setTimeout(() => {
                    router.push('/login');
                }, 1500);
            }else {
                messageApi.error(responseData?.object || "Đăng ký thất bại. Vui lòng thử lại.");
            }     
        } catch (error) {
            messageApi.error("Đăng ký thất bại. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    };

    const onFinishFailed: FormProps<FormValues>['onFinishFailed'] = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    return (
        <div className="my-10 p-8 min-w-sm mx-auto bg-white shadow-lg rounded-lg">
			{contextHolder}
            <div className='mb-8'>
                <div className='relative mx-auto aspect-square w-[50%]'>
                    <Image
                        src={'/images/logo.png'}
                        alt=''
                        fill
                    />
                </div>
                <p className='text-center text-4xl font-bold italic'>Sign up</p>
            </div>

            <Form
                layout='vertical'
                name='basic'
                onFinish={onFinish}
                onFinishFailed={onFinishFailed}
                className= 'w-[500px]'
            >
                <Form.Item<FormValues>
                    name='username'
                    label='Username'
                    rules={[{ required: true, message: 'Please input your username!' }]}
                    className='w-full'
                >
                    <Input placeholder='User name' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='fullName'
                    label='FullName'
                    rules={[{ required: true, message: 'Please input your full name!' }]}
                    className='w-full'
                >
                    <Input placeholder='Full name' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='phoneNumber'
                    label='PhoneNumber'
                    rules={[
                        { required: true, message: 'Please input your phone number!' },
                        { pattern: /^0\d*$/, message: 'Phone number must start with 0 and contain only numbers' },
                    ]}
                    className='w-full'
                >
                    <Input placeholder='Phone number' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='email'
                    label='Email'
                    rules={[
                        { required: true, message: 'Please input your email!' },
                        { type: 'email', message: 'The input is not valid E-mail!' }
                    ]}
                    className='w-full'
                >
                    <Input placeholder='Email' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='password'
                    label='Password'
                    rules={[
                        { required: true, message: 'Please input your password!' },
                        {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                            message: 'Password must be at least 8 characters, including uppercase, lowercase, number, and special character',
                        },
                    ]}
                    className='w-full'
                >
                    <Input.Password placeholder='Password' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='repassword'
                    label='Re-Password'
                    dependencies={['password']}
                    rules={[
                        { required: true, message: 'Please confirm your password!' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('password') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(new Error('Passwords do not match'));
                            },
                        }),
                    ]}
                    className='w-full'
                >
                    <Input.Password placeholder='Confirm Password' />
                </Form.Item>

                <Button
                    type='primary'
                    htmlType='submit'
                    className='w-full uppercase text-link'
                    loading={isLoading}
                    shape="round"
                >
                    Sign up
                </Button>
            </Form>

            <div className='mt-8 text-center'>
                <p>
                    Already have an account ?{' '}
                    <Link href='/login' className='ml-5'>
                    <Button icon={<LoginOutlined />} className="mt-2" >Login</Button>
                    </Link>
                </p>
                <div className='mt-2'>
					<p>or sign up with:</p>
					<Button icon={<GoogleOutlined />} className="mt-2" shape="round">Google</Button>
				</div>
            </div>
        </div>
    );
};
