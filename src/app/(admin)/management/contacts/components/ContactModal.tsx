import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Image, message } from 'antd';
import axiosInstance from '@/api/axiosInstance';

const ContactModal = ({ id, open, handleModalCancel }: any) => {
    const [form] = Form.useForm();
    const [status, setStatus] = useState<number | null>(null);

    useEffect(() => {
        if (id) {
            form.setFieldsValue({
                ...open,
            });
            setStatus(open?.status);
        }
    }, [form, open]);

    const confirmContract = async (data: any) => {
        try {
            const response = await axiosInstance.put('GuestContact/ConfirmContract',
                {
                    guestContactID: id,
                    note: data.note,
                    status: data.status
                },
                {
                    params: {
                        GuestContactID: id,
                    }
                }
            );

            if (response?.data?.statusCode === 200) {
                message.success('Phản hồi thành công!');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleSubmit = (status: number) => {
        form.setFieldsValue({ status });
        form.submit();
    };

    return (
        <Modal
            title={'Xem liên hệ'}
            open={true}
            onCancel={handleModalCancel}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={confirmContract}>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Tiêu đề
                    </label>
                    <p style={{ margin: 0 }}>{form.getFieldValue('title')}</p>
                </div>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Nội dung
                    </label>
                    <p style={{ margin: 0 }}>{form.getFieldValue('content')}</p>
                </div>
                {status === 2 ? (
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                            Phản hồi
                        </label>
                        <p style={{ margin: 0 }}>
                            {form.getFieldValue('note')}
                        </p>
                    </div>
                ) : (
                    <Form.Item
                        label="Phản hồi"
                        name="note"
                        rules={[{ required: true, message: 'Vui lòng nhập phản hồi' }]}
                    >
                        <Input.TextArea
                            rows={3}
                            placeholder="Nhập phản hồi"
                        />
                    </Form.Item>
                )}
                <Form.Item name="status" hidden>
                    <Input type="hidden" />
                </Form.Item>
                {(status === 1 || status === 3) && (
                    <div className="flex gap-6 justify-end">
                        <Button className="w-[100px]" onClick={handleModalCancel}>Hủy</Button>
                        <Button
                            className="w-[100px]"
                            type="primary"
                            onClick={() => handleSubmit(3)}
                        >
                            Liên hệ lại
                        </Button>
                        <Button
                            className="w-[150px]"
                            type="primary"
                            onClick={() => handleSubmit(2)}
                        >
                            Liên hệ thành công
                        </Button>
                    </div>
                )}
            </Form>
        </Modal>
    );
};

export default ContactModal;
