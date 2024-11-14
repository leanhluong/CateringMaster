'use client';

import { Button, Form, FormProps, Input, message } from 'antd';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { resetPassword } from '@/api/authentication/resetPassword';
import { useRouter } from 'next/navigation';
import { LoginOutlined } from '@ant-design/icons';

interface FormValues {
    email?: string;
    codeVerify?: string;
    newPassword?: string;
    rePassword?: string;
}

export const ResetPassword = () => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const [messageApi, contextHolder] = message.useMessage();

    const onFinish: FormProps<FormValues>['onFinish'] = async (values) => {
        try {
            setIsLoading(true);
            const payload = {
                email: values.email!,
                codeVerify: values.codeVerify!,
                newPassword: values.newPassword!,
                rePassword: values.rePassword!,
            };

            const responseData = await resetPassword(payload);
            console.log("API Response:", responseData);
            messageApi.success("Password reset successfully! Redirecting to login...");
            setTimeout(() => {
                router.push('/login');
            }, 1500);
        } catch (error) {
            messageApi.error("An error occurred. Please try again.");
            console.error("Reset Password Error:", error);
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
                    <Image src={'/images/logo.png'} alt='' fill />
                </div>
                <p className='text-center text-3xl font-bold italic my-2'>Change new password</p>
            </div>
            <Form 
                layout='vertical'
                onFinish={onFinish} 
                onFinishFailed={onFinishFailed} 
                className='w-[400px]'
                >
                <Form.Item
                    name='email'
                    label='email'
                    rules={[{ required: true, message: 'Please input your email!' }]}
                >
                    <Input placeholder='Email' />
                </Form.Item>

                <Form.Item
                    name='codeVerify'
                    label='CodeVerify'
                    rules={[{ required: true, message: 'Please input the verification code!' }]}
                >
                    <Input placeholder='Verification Code' />
                </Form.Item>

                <Form.Item
                    name='newPassword'
                    label='NewPassword'
                    rules={[
                        { required: true, message: 'Please input your new password!' },
                        {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                            message: 'Password must be at least 8 characters, including uppercase, lowercase, number, and special character',
                        },
                    ]}
                >
                    <Input.Password placeholder='New Password' />
                </Form.Item>

                <Form.Item
                    name='rePassword'
                    label='rePassword'
                    rules={[
                        { required: true, message: 'Please confirm your new password!' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('newPassword') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(new Error('The two passwords do not match!'));
                            },
                        }),
                    ]}
                >
                    <Input.Password placeholder='Confirm New Password' />
                </Form.Item>

                <Button
                    type='primary'
                    htmlType='submit'
                    className='w-full uppercase text-link'
                    loading={isLoading}
                >
                    Reset Password
                </Button>
            </Form>
            <div className='mt-8 text-center'>
				<p>
					Not a member ?{' '}
					<Link href={'/register'} className='ml-5'>
                    <Button icon={<LoginOutlined />} className="my-2" >Register</Button>
					</Link>
				</p>
				<p> OR </p>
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
