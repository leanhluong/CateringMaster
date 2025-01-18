import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, DatePicker, Upload, Button, message, Image, Select } from 'antd';
import { CameraOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axiosInstance from '@/api/axiosInstance';
import { error } from 'console';

const SupplierModal = ({ id, open, handleModalCancel }: any) => {
    const [form] = Form.useForm();
    const [ingredientList, setIngredientList] = useState<any[]>([]);

    const getListIngredient = async () => {
        try{
            const response = await axiosInstance.get('Ingredient/GetIngredients',
            );
            if (response?.data?.statusCode === 200) {
                setIngredientList(response?.data?.object);
            }else{
                message.error(response?.data?.object);
            }
        } catch (error){
            console.error('Error fetching data:', error);
        } 
    }

    useEffect(() => {
        getListIngredient();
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
                    ingredientList: data.ingredientList,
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
                <Form.Item
                    label="Nguyên liệu cung cấp"
                    name="ingredientList"
                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                >
                    <Select
                        mode="multiple"
                        style={{ width: '100%' }}
                        placeholder="Please select"
                        options={ingredientList.map((item) => ({ label: item?.ingredientName, value: item?.ingredientID }))}
                    />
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


