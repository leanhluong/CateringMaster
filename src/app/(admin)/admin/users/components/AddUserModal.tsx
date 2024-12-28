import React, { useState } from 'react';
import { Modal, Input, DatePicker, Select, Form, Button } from 'antd';
import axiosInstance from '@/api/axiosInstance';

const { Option } = Select;

const AddUserModal = ({ isVisible, onClose, onUserAdded, roles } : any) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleAddUser = async (values: any) => {
        try {
            setLoading(true);
            const response = await axiosInstance.post('/User/CreateUser', {
                fullName: values.fullName,
                email: values.email,
                phoneNumber: values.phoneNumber,
                birthday: values.birthday.format('YYYY-MM-DD'),
                address: values.address,
                roleID: values.roleID,
            });

            if (response?.data?.isError) {
                console.error(response.data.message);
                return;
            }

            form.resetFields();
            onUserAdded();
            onClose();
        } catch (error) {
            console.error('Error adding user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        form.resetFields();
    };

    

    return (
        <Modal
            title="Thêm người dùng mới"
            open={isVisible}
            onCancel={onClose}
            footer={null}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleAddUser}
            >
                <Form.Item
                    label="Họ và tên"
                    name="fullName"
                    rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
                >
                    <Input placeholder="Nhập họ và tên" />
                </Form.Item>

                <Form.Item
                    label="Email"
                    name="email"
                    rules={[{ required: true, type: 'email', message: 'Vui lòng nhập email hợp lệ!' }]}
                >
                    <Input placeholder="Nhập email" />
                </Form.Item>

                <Form.Item
                    label="Số điện thoại"
                    name="phoneNumber"
                    rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
                >
                    <Input placeholder="Nhập số điện thoại" />
                </Form.Item>

                <Form.Item
                    label="Ngày sinh"
                    name="birthday"
                    rules={[{ required: true, message: 'Vui lòng chọn ngày sinh!' }]}
                >
                    <DatePicker style={{ width: '100%' }} />
                </Form.Item>

                <Form.Item
                    label="Địa chỉ"
                    name="address"
                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
                >
                    <Input placeholder="Nhập địa chỉ" />
                </Form.Item>

                <Form.Item
                    label="Vai trò"
                    name="roleID"
                    rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
                >
                    <Select placeholder="Chọn vai trò">
                        {roles?.map((role: any) => (
                            <Option key={role.roleID} value={role.roleID}>
                                {role.roleName}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                        Thêm người dùng
                    </Button>
                </Form.Item>

                <Form.Item>
                    <Button type="default" onClick={handleClear} block>
                        Clear
                    </Button>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default AddUserModal;
