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
            title={id ? "Xem phản hồi" : "Tạo phản hồi"}
            open={open}
            onCancel={handleModalCancel}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={createFeedback}>
                <Form.Item
                    label="Tiêu đề"
                    name="title"
                    rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
                >
                    <Input placeholder="Nhập tiêu đề" disabled={isView} />
                </Form.Item>
                {isView ? (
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

                <Form.Item
                    label="Nội dung"
                    name="content"
                    rules={[{ required: true, message: 'Vui lòng nhập nội dung' }]}
                >
                    <Input.TextArea rows={3} placeholder="Nhập nội dung" disabled={isView} />
                </Form.Item>
                {isView && (
                    <Form.Item
                        label="Phản hồi"
                        name="processNote"
                        rules={[{ required: true, message: 'Vui lòng nhập phản hồi' }]}
                    >
                        <Input.TextArea rows={3} disabled />
                    </Form.Item>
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
