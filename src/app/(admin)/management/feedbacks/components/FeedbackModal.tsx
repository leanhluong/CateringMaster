import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Image, message } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import { title } from 'process';

const FeedbackModal = ({ id, open, handleModalCancel }: any) => {
    const [form] = Form.useForm();
    console.log(open);

    useEffect(() => {
        if (id) {
            form.setFieldsValue({
                ...open,
            })
        }
    }, [form, open]);

    const processNote = async (data: any) => {
        try {
            const response = await axiosInstance.put('FeedBack/ProcessNote',
                {
                    feedbackID: id,
                    processNote: data.summary,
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
                <Form.Item
                    label="Tiêu đề"
                    name="title"
                >
                    <Input placeholder="Nhập tiêu đề " disabled />
                </Form.Item>
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '10px',
                    }}
                >
                    {open?.files?.map((file: any, index: number) => (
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
                                alt="logo"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                }}
                            />
                        </div>
                    ))}
                </div>
                <Form.Item
                    label="Nội dung"
                    name="content"
                >
                    <Input.TextArea rows={3} placeholder="Nhập nội dung" disabled />
                </Form.Item>
                <Form.Item
                    label="Phản hồi"
                    name="processNote"
                    rules={[{ required: true, message: 'Vui lòng nhập phản hồi' }]}
                >
                    <Input.TextArea rows={3} placeholder="Nhập phản hồi" />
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

export default FeedbackModal;
