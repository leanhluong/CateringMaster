import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Upload, message, Image } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';

const FeedbackModal = ({ id, open, handleModalCancel, isView }: any) => {
    const [form] = Form.useForm();
    const [fileList, setFileList] = useState([]);

    console.log("open", open);

    useEffect(() => {
        if (id) {
            form.setFieldsValue({
                ...open,
            })
        }
    }, [form, open]);

    const handleBeforeUpload = (file: any) => {
        const allowedImageTypes = ["image/jpeg", "image/png", "image/gif"];
        const isAllowedType = allowedImageTypes.includes(file.type);
        if (!isAllowedType) {
            message.error('Vui lòng chọn file hình ảnh đúng định dạng (JPG, PNG, GIF).');
        }
        return isAllowedType || Upload.LIST_IGNORE;
    };

    const handleChange = (info: any) => {
        setFileList(info.fileList.map((file: any) => {
            if (file.response) {
                file.url = file.response.url;
            }
            return file;
        }));
    };
    const createFeedback = async (data: any) => {
        try {
            const formData = new FormData();
            fileList.forEach((file: any) => {
                formData.append('file', file.originFileObj);
            });
            const response2 = await axiosInstance.post('File/UploadFile', formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                })
            const imageUrl = response2.data.object
            const response = await axiosInstance.post('FeedBack/InsertFeedBack', {
                title: data.title,
                content: data.content,
                file: imageUrl
            });
            if (response?.data?.statusCode === 200) {
                message.success('Thêm phản hồi thành công !');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }

    return (
        <Modal
            title={isView ? "Xem phản hồi" : "Tạo phản hồi"}
            open={open}
            onCancel={handleModalCancel}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={createFeedback}>
                {isView ? (
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                            Tiêu đề
                        </label>
                        <p style={{ margin: 0 }}>{form.getFieldValue('title')}</p>
                    </div>
                ) : (
                    <Form.Item
                        label="Tiêu đề"
                        name="title"
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
                    >
                        <Input placeholder="Nhập tiêu đề" />
                    </Form.Item>)
                }
                {isView ? (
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
                ) : (
                    <Form.Item
                        label="Ảnh"
                        rules={[{ required: true, message: 'Vui lòng upload ảnh' }]}
                        name="image"
                        className="m-0 p-0"
                    >
                        <Upload.Dragger
                            className="dragger"
                            beforeUpload={handleBeforeUpload}
                            onChange={handleChange}
                            fileList={fileList}
                            style={{ width: '100%', border: 'none', backgroundColor: 'white', margin: 'auto' }}
                            accept="image/*"
                            multiple={true}
                            listType="picture"
                        >
                            <Button icon={<UploadOutlined />} disabled={isView}>
                            </Button>
                        </Upload.Dragger>
                    </Form.Item>
                )}
                {isView ? (
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                            Nội dung
                        </label>
                        <p style={{ margin: 0 }}>{form.getFieldValue('content')}</p>
                    </div>
                ) : (
                    <Form.Item
                        label="Nội dung"
                        name="content"
                        rules={[{ required: true, message: 'Vui lòng nhập nội dung' }]}
                    >
                        <Input.TextArea rows={3} placeholder="Nhập nội dung" />
                    </Form.Item>)
                }
                {isView && (
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                            Phản hồi
                        </label>
                        <p style={{ margin: 0 }}>
                            {form.getFieldValue('processNote')}
                        </p>
                    </div>
                )}
                {!isView && (
                    <div className="flex gap-6 justify-end">
                        <Button className="w-[100px]" onClick={handleModalCancel}>
                            Hủy
                        </Button>
                        <Button className="w-[100px]" htmlType="submit" type="primary">
                            Lưu
                        </Button>
                    </div>
                )}
            </Form>
        </Modal >
    );
};

export default FeedbackModal;
