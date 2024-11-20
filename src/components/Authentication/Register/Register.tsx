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
    CustomerCode: string;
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
                CustomerCode: values.CustomerCode,
            };
            const responseData = await register(payload);
            if (responseData?.isOk) {
                console.log(responseData);
                messageApi.success("Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...");
                setTimeout(() => {
                    router.push('/login');
                }, 1500);
            } else {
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
                <p className='text-center text-4xl font-bold italic'>Đăng nhập</p>
            </div>

            <Form
                layout='vertical'
                name='basic'
                onFinish={onFinish}
                onFinishFailed={onFinishFailed}
                className='w-[500px]'
            >
                <Form.Item<FormValues>
                    name='username'
                    label='Tên người dùng'
                    rules={[{ required: true, message: 'Vui lòng nhập tên người dùng!' }]}
                    className='w-full'
                >
                    <Input placeholder='Nhập tên người dùng' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='fullName'
                    label='Tên đầy đủ'
                    rules={[{ required: true, message: 'Vui lòng nhập tên đầy đủ!' }]}
                    className='w-full'
                >
                    <Input placeholder='Nhập tên đầy đủ' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='phoneNumber'
                    label='Số điện thoại'
                    rules={[
                        { required: true, message: 'Vui lòng nhập số điện thoại!' },
                        { pattern: /^0\d*$/, message: 'Số điện thoại phải bắt đầu bằng số 0 và chỉ chứa số' },
                    ]}
                    className='w-full'
                >
                    <Input placeholder='Nhập số điện thoại' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='email'
                    label='Email'
                    rules={[
                        { required: true, message: 'Vui lòng nhập email!' },
                        { type: 'email', message: 'Email đầu vào không hợp lệ!' }
                    ]}
                    className='w-full'
                >
                    <Input placeholder='Nhập email' className='w-full' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='password'
                    label='Mật khẩu'
                    rules={[
                        { required: true, message: 'Vui lòng nhập mật khẩu!' },
                        {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                            message: 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt',
                        },
                    ]}
                    className='w-full'
                >
                    <Input.Password placeholder='Nhập mật khẩu' />
                </Form.Item>

                <Form.Item<FormValues>
                    name='repassword'
                    label='Nhập lại mật khẩu'
                    dependencies={['password']}
                    rules={[
                        { required: true, message: 'Vui lòng nhập lại mật khẩu!' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('password') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(new Error('Mật khẩu không khớp'));
                            },
                        }),
                    ]}
                    className='w-full'
                >
                    <Input.Password placeholder='Nhập lại mật khẩu' />
                </Form.Item>
                <Form.Item<FormValues>
                    name='CustomerCode'
                    label='Mã khách hàng'
                    rules={[
                        { required: true, message: 'Vui lòng nhập mã khách hàng!' },
                    ]}
                    className='w-full'
                >
                    <Input placeholder='Nhập mã khách hàng' className='w-full' />
                </Form.Item>

                <Button
                    type='primary'
                    htmlType='submit'
                    className='w-full uppercase text-link'
                    loading={isLoading}
                    shape="round"
                >
                    Đăng kí
                </Button>
            </Form>

            <div className='mt-8 text-center'>
                <p>
                    Đã có tài khoản ?{' '}
                    <Link href='/login' className='ml-5'>
                        <Button icon={<LoginOutlined />} className="mt-2" >Đăng nhập</Button>
                    </Link>
                </p>
                <div className='mt-2'>
                    <p>hoặc đăng kí với :</p>
                    <Button icon={<GoogleOutlined />} className="mt-2" shape="round">Google</Button>
                </div>
            </div>
        </div>
    );
};
