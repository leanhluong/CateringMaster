import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, DatePicker, Upload, Button, message, Image } from 'antd';
import { CameraOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axiosInstance from '@/api/axiosInstance';

const SupplierModal = ({ id, open, handleModalCancel }: any) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (id) {
            form.setFieldsValue({
                ...open,
            })
        }
    }, [id]);

    const handleSubmit = (values: any) => {
        if (!!id) {
            updateSupplier(values)
        } else {
            createSupplier(values)
        }
    }

    const createSupplier = async (data: any) => {
        try {
            const response = await axiosInstance.post('Supplier/CreateSupllier',
                {
                    fullname: data.fullname,
                    phoneNumber: data.phoneNumber,
                    email: data.email,
                    address: data.address,
                }
            );
            if (response?.data?.statusCode === 200) {
                message.success('Thêm nhà cung cấp thành công !');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    const updateSupplier = async (data: any) => {
        try {
            const response = await axiosInstance.put('Supplier/UpdateSupplier', {
                ...data,
                SupplierID: id,
                code: ""
            });
            if (response?.data?.statusCode === 200) {
                message.success('Cập nhật nhà cung cấp thành công !');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }

    return (
        <Modal
            title={id ? "Chỉnh sửa nhà cung câp" : "Thêm nhà cung cấp"}
            open={true}
            onCancel={handleModalCancel}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item
                    label="Tên nhà cung cấp"
                    name="fullname"
                    rules={[{ required: true, message: 'Vui lòng nhập tên nhà cung cấp' }]}
                >
                    <Input placeholder="Nhập tên nhà cung cấp" />
                </Form.Item>
                <Form.Item
                    label="Số điện thoại"
                    name="phoneNumber"
                    rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
                >
                    <Input placeholder="Nhập số điện thoại" />
                </Form.Item>
                <Form.Item
                    label="Email"
                    name="email"
                    rules={[{ required: true, message: 'Vui lòng nhập email' }]}
                >
                    <Input placeholder="Nhập email" />
                </Form.Item>
                <Form.Item
                    label="Địa chỉ"
                    name="address"
                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                >
                    <Input placeholder="Nhập địa chỉ" />
                </Form.Item>
                {
                    <div className="flex gap-6 justify-end">
                        <Button className="w-[100px]" onClick={handleModalCancel}>Hủy</Button>
                        <Button className="w-[100px]" htmlType="submit" type="primary">Lưu</Button>
                    </div>
                }
            </Form>
        </Modal>
    );
};

export default SupplierModal;


