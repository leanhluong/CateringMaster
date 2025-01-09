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
                Password: values.newPassword!,
                RePassword: values.rePassword!,
            };

            const responseData = await resetPassword(payload);
            if (responseData?.statusCode === 200) {
                messageApi.success("Đổi mật khẩu thành công!");
                setTimeout(() => {
                    router.push('/login');
                }, 1500);
            } else {
                messageApi.error(responseData?.object || "Có lỗi trong quá trình thực hiện. Vui lòng thử lại.");
            }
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
                <p className='text-center text-3xl font-bold italic my-2'>Đổi mật khẩu</p>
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
                // hidden
                >
                    <Input placeholder='Email' />
                </Form.Item>

                <Form.Item
                    name='codeVerify'
                    label='Mã xác minh'
                    rules={[{ required: true, message: 'Mã xác minh không được bỏ trống!' }]}
                >
                    <Input placeholder='Nhập mã xác minh' />
                </Form.Item>

                <Form.Item
                    name='newPassword'
                    label='Mật khẩu mới'
                    rules={[
                        { required: true, message: 'Mật khẩu mới không được bỏ trống!' },
                        {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                            message: 'Mật khẩu phải chứa ít nhất 8 kí tự, bao gồm viết hoa, viết thường, số, và ký tự đặc biệt',
                        },
                    ]}
                >
                    <Input.Password placeholder='Nhập mật khẩu mới' />
                </Form.Item>

                <Form.Item
                    name='rePassword'
                    label='Nhập lại mật khẩu mới'
                    rules={[
                        { required: true, message: 'Hãy xác nhận lại mật khẩu mới!' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('newPassword') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(new Error('Mật khẩu không trùng khớp!'));
                            },
                        }),
                    ]}
                >
                    <Input.Password placeholder='' />
                </Form.Item>

                <Button
                    type='primary'
                    htmlType='submit'
                    className='w-full uppercase text-link'
                    loading={isLoading}
                >
                    Đặt lại mật khẩu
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
