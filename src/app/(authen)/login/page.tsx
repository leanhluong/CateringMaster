"use client";
// import { useState } from 'react';
// import Link from 'next/link';

// const Login = () => {
//     const [email, setEmail] = useState('');
//     const [password, setPassword] = useState('');

//     const handleSubmit = (e: React.FormEvent) => {
//         e.preventDefault();
//         console.log('Email:', email);
//         console.log('Password:', password);
//     };

//     return (
//         <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem', border: '1px solid #ccc', borderRadius: '8px' }}>
//             <h2>Đăng Nhập</h2>
//             <form onSubmit={handleSubmit}>
//                 <div style={{ marginBottom: '1rem' }}>
//                     <label>Email:</label>
//                     <input
//                         type="email"
//                         value={email}
//                         onChange={(e) => setEmail(e.target.value)}
//                         required
//                         style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
//                     />
//                 </div>
//                 <div style={{ marginBottom: '1rem' }}>
//                     <label>Password:</label>
//                     <input
//                         type="password"
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         required
//                         style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
//                     />
//                 </div>
//                 <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px' }}>
//                     Đăng nhập
//                 </button>
//             </form>
//             {/* <div style={{ textAlign: 'right', marginTop: '1rem' }}>
//                 <Link href="/forgot-password">
//                     <a style={{ color: '#0070f3', textDecoration: 'underline' }}>Quên mật khẩu?</a>
//                 </Link>
//             </div> */}
//         </div>
//     );
// };

// export default Login;
import React from 'react';
import type { FormProps } from 'antd';
import { Button, Checkbox, Form, Input } from 'antd';

type FieldType = {
    username?: string;
    password?: string;
    remember?: string;
};

const onFinish: FormProps<FieldType>['onFinish'] = (values) => {
    console.log('Success:', values);
};

const onFinishFailed: FormProps<FieldType>['onFinishFailed'] = (errorInfo) => {
    console.log('Failed:', errorInfo);
};

const App: React.FC = () => (
    <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f0f2f5'
    }}>
        <div style={{
            padding: '2rem',
            borderRadius: '8px',
            backgroundColor: '#ffffff',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            width: '100%',
            maxWidth: '400px'
        }}>
            <Form
                name="basic"
                labelCol={{ span: 8 }}
                wrapperCol={{ span: 16 }}
                initialValues={{ remember: true }}
                onFinish={onFinish}
                onFinishFailed={onFinishFailed}
                autoComplete="off"
            >
                <Form.Item<FieldType>
                    label="Username"
                    name="username"
                    rules={[{ required: true, message: 'Please input your username!' }]}
                >
                    <Input />
                </Form.Item>

                <Form.Item<FieldType>
                    label="Password"
                    name="password"
                    rules={[{ required: true, message: 'Please input your password!' }]}
                >
                    <Input.Password />
                </Form.Item>

                <Form.Item<FieldType>
                    name="remember"
                    valuePropName="checked"
                    wrapperCol={{ offset: 8, span: 16 }}
                >
                    <Checkbox>Remember me</Checkbox>
                </Form.Item>

                <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
                    <Button type="primary" htmlType="submit">
                        Submit
                    </Button>
                </Form.Item>
            </Form>
        </div>
    </div>
);

export default App;
