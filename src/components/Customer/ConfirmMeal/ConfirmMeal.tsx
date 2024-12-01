import React, { useEffect, useState } from 'react';
import { Modal, Form, Button, Table, DatePicker, Input, message } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';
import { getCookie } from 'cookies-next';

const ConfirmMeal = ({ open, handleModalCancel }: any) => {
    const [form] = Form.useForm();
    const [data, setData] = useState([]);
    const [contractID, setContractID] = useState<string | undefined>();
    const [isCancel, setIsCancel] = useState(false);
    const customerID = getCookie("customerID")?.toString() ?? "";

    const getDetailMealShift = async () => {
        try {
            const response = await axiosInstance.get("MealShift/GetDetailMealShift", {
                params: {
                    CustomerID: customerID,
                },
            });

            const mealData = response?.data?.object || {};
            const mealShifts = mealData?.mealShift || [];

            form.setFieldsValue({
                startDate: dayjs(mealData?.startDate),
                endDate: dayjs(mealData?.endDate),
            });

            setData(mealShifts);
            setContractID(mealData?.contractID);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handleSubmit = async () => {
        try {
            const formData = await form.validateFields();
            const requestBody = {
                contractID,
                isConfirm: !isCancel,
                ...(isCancel && { reason: formData.reason }),
            };

            const response = await axiosInstance.post('MealShift/ConfirmMealShift', requestBody);

            if (response?.data?.statusCode === 200) {
                message.success(isCancel ? 'Hủy thành công!' : 'Xác nhận thành công!');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error submitting data:', error);
        }
    };

    useEffect(() => {
        getDetailMealShift();
    }, []);

    const columns = [
        {
            title: 'Ca ăn',
            dataIndex: 'mealCateName',
            key: 'mealCateName',
        },
        {
            title: 'Số lượng',
            dataIndex: 'estimatedQuantity',
            key: 'estimatedQuantity',
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
        },
    ];

    return (
        <Modal
            title="Tạo ca ăn theo hợp đồng"
            onCancel={handleModalCancel}
            open={open}
            style={{ marginTop: '-80px' }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px', flex: '2' }}>
                        <Form.Item name="startDate" style={{ flex: '1' }}>
                            <DatePicker
                                placeholder="Ngày bắt đầu"
                                style={{ width: '100%' }}
                                format="YYYY-MM-DD"
                            />
                        </Form.Item>
                        <Form.Item name="endDate" style={{ flex: '1' }}>
                            <DatePicker
                                placeholder="Ngày kết thúc"
                                style={{ width: '100%' }}
                                format="YYYY-MM-DD"
                            />
                        </Form.Item>
                    </div>
                </div>

                <Table columns={columns} dataSource={data} rowKey="mealShiftID" pagination={false} bordered />

                {isCancel && (
                    <Form.Item
                        name="reason"
                        label="Lý do hủy"
                        rules={[{ required: true, message: 'Vui lòng nhập lý do hủy!' }]}
                    >
                        <Input.TextArea placeholder="Nhập lý do hủy" />
                    </Form.Item>
                )}

                <div className="flex gap-6 justify-end" style={{ marginTop: 16 }}>
                    <Button
                        type="primary"
                        danger
                        onClick={() => {
                            setIsCancel(true);
                            form.submit();
                        }}
                    >
                        Từ chối
                    </Button>
                    <Button
                        type="primary"
                        onClick={() => {
                            setIsCancel(false);
                            form.submit();
                        }}
                    >
                        Xác nhận
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};

export default ConfirmMeal;
