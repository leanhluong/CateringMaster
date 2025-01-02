import axiosInstance from "@/api/axiosInstance";
import { Button, Form, Input, message, Modal } from "antd"
import { useEffect } from "react";

const CustomerModal = ({ id, handleModalCancel, initialValues = {} }: any) => {
    const [form] = Form.useForm();
    const getCustomerDetail = async () => {
        try {
            const response = await axiosInstance.get('/Customer/ViewCustomer', {
                params: {
                    CustomerId: id,
                },
            });
            form.setFieldsValue(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };
    const createCustomer = async (data: any) => {
        try {
            const response = await axiosInstance.post('/Customer/CreateCustomer', data);
            if (response?.data?.statusCode === 200) {
                message.success('Thêm khách hàng thành công !');
                handleModalCancel();
            }else{
                message.error(response?.data?.object);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    const updateCustomer = async (data: any) => {
        try {
            const response = await axiosInstance.put('/Customer/UpdateCustomer', {
                ...data,
                CustomerId: id,
            });
            if (response?.data?.statusCode === 200) {
                message.success('Cập nhật khách hàng thành công !');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    const handleSubmit = (values: any) => {
        if (id) {
            updateCustomer(values)
        } else {
            createCustomer(values)
        }
    }
    useEffect(() => {
        form.resetFields();
        // if (id) {
            getCustomerDetail();
        // }
    }, [id]);

    return (
        <Modal
            title={id ? "Chỉnh sửa thông tin khách hàng" : "Tạo khách hàng"}
            open={true}
            onCancel={handleModalCancel}
            footer={null}
        >
            <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleSubmit}>
                <Form.Item label="Tên công ty" name="companyName" rules={[{ required: true, message: 'Vui lòng nhập tên công ty' }]}>
                    <Input placeholder="Nhập tên công ty" />
                </Form.Item>
                <Form.Item label="Email" name="email" rules={[
                    { required: true, message: 'Vui lòng nhập email!' },
                    { type: 'email', message: 'Email không đúng định dạng!' },
                ]}>
                    <Input placeholder="Nhập email" />
                </Form.Item>
                <Form.Item label="Số điện thoại" name="phoneNumber" rules={[
                    { required: true, message: 'Vui lòng nhập số điện thoại!' },
                    {
                        pattern: /^0\d{9}$/,
                        message: 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0!',
                    },
                ]}>
                    <Input placeholder="Nhập số điện thoại" />
                </Form.Item>
                <Form.Item label="Địa chỉ" name="address" rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}>
                    <Input placeholder="Nhập địa chỉ" />
                </Form.Item>
                <Form.Item label="Mã số thuế" name="taxcode" rules={[{ required: true, message: 'Vui lòng nhập mã số thuếthuế!' }]}>
                    <Input placeholder="Nhập mã số thuế" />
                </Form.Item>
                <div className="flex gap-6 justify-end">
                    <Button className="w-[100px]" onClick={handleModalCancel}>Hủy</Button>
                    <Button className="w-[100px]" htmlType="submit" type="primary">Lưu</Button>
                </div>
            </Form>
        </Modal>
    )
}

export default CustomerModal