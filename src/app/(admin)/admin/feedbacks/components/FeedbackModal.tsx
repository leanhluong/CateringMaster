import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Image, message } from 'antd';
import axiosInstance from '@/api/axiosInstance';

const FeedbackModal = ({ id, open, handleModalCancel }: any) => {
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

    const processNote = async (data: any) => {
        try {
            const response = await axiosInstance.put('FeedBack/ProcessNote',
                {
                    feedbackID: id,
                    processNote: data.processNote,
                    status: data.status
                },
                {
                    params: {
                        FeedbackID: id,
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
            title={'Xem phản hồi'}
            open={true}
            onCancel={handleModalCancel}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={processNote}>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Tiêu đề
                    </label>
                    <p style={{ margin: 0 }}>{form.getFieldValue('title')}</p>
                </div>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Hình ảnh
                    </label>
                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '10px',
                        }}
                    >
                        {open?.files?.length > 0 ? (
                            open.files.map((file: any, index: number) => (
                                <div
                                    key={index}
                                    style={{
                                        width: '100px',
                                        height: '100px',
                                        overflow: 'hidden',
                                        borderRadius: '8px',
                                    }}
                                >
                                    <Image
                                        src={file}
                                        alt="Hình ảnh phản hồi"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                        }}
                                    />
                                </div>
                            ))
                        ) : (
                            <p style={{ margin: 0, fontStyle: 'italic', color: '#888' }}>
                            </p>
                        )}
                    </div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Nội dung
                    </label>
                    <p style={{ margin: 0 }}>{form.getFieldValue('content')}</p>
                </div>
                {status === 1 ? (
                    <Form.Item
                        label="Phản hồi"
                        name="processNote"
                        rules={[{ required: true, message: 'Vui lòng nhập phản hồi' }]}
                    >
                        <Input.TextArea
                            rows={3}
                            placeholder="Nhập phản hồi"
                        />
                    </Form.Item>
                ) : (
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                            Phản hồi
                        </label>
                        <p style={{ margin: 0 }}>
                            {form.getFieldValue('processNote')}
                        </p>
                    </div>
                )}
                <Form.Item name="status" hidden>
                    <Input type="hidden" />
                </Form.Item>
                {status === 1 && (
                    <div className="flex gap-6 justify-end">
                        <Button className="w-[100px]" onClick={handleModalCancel}>Hủy</Button>
                        <Button
                            className="w-[100px]"
                            type="primary"
                            onClick={() => handleSubmit(3)}
                        >
                            Từ chối
                        </Button>
                        <Button
                            className="w-[100px]"
                            type="primary"
                            onClick={() => handleSubmit(2)}
                        >
                            Chấp nhận
                        </Button>
                    </div>
                )}
            </Form>
        </Modal>
    );
};

export default FeedbackModal;
