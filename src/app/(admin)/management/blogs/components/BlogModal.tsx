import React, { useState } from 'react';
import { Modal, Form, Input, Select, DatePicker, Upload, Button } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { Editor } from '@tinymce/tinymce-react';
import dayjs from 'dayjs';

const { Option } = Select;

const BlogModal = ({ visible, onClose, onSubmit = {} }: any) => {
    const [form] = Form.useForm();
    const [content, setContent] = useState('');

    const handleSubmit = () => {
        form
            .validateFields()
            .then((values) => {
                const formData = { ...values, content };
                console.log('Blog Data:', formData);
                onSubmit(formData);
                form.resetFields();
                setContent('');
            })
            .catch((info) => {
                console.log('Validation Failed:', info);
            });
    };
    const handleEditorChange = (newContent: any) => {
        setContent(newContent);
    };

    return (
        <Modal
            title="Tạo Bài Viết"
            open={visible}
            onCancel={onClose}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={[
                <Button key="cancel" onClick={onClose}>
                    Hủy
                </Button>,
                <Button key="submit" type="primary" onClick={handleSubmit}>
                    Lưu
                </Button>,
            ]}
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    label="Tiêu đề"
                    name="title"
                    rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
                >
                    <Input placeholder="Nhập tiêu đề bài viết" />
                </Form.Item>
                <div className="flex justify-between">
                    <div className="w-1/2 pr-2">
                        <Form.Item
                            label="Loại bài viết"
                            name="category"
                            rules={[{ required: true, message: 'Vui lòng chọn loại bài viết' }]}
                        >
                            <Select placeholder="Chọn loại bài viết">
                                <Option value="Tin tức">Tin tức</Option>
                                <Option value="Công nghệ">Công nghệ</Option>
                            </Select>
                        </Form.Item>
                    </div>
                    <div className="w-1/2 pl-2">
                        <Form.Item
                            label="Ngày công bố"
                            name="publishDate"
                            rules={[
                                {
                                    validator: (_, value) =>
                                        value && value.isBefore(dayjs(), 'day')
                                            ? Promise.reject('Ngày công bố phải là hôm nay hoặc sau hôm nay')
                                            : Promise.resolve(),
                                },
                            ]}
                        >
                            <DatePicker
                                style={{ width: '100%' }}
                                format="DD/MM/YYYY"
                                defaultValue={dayjs()}
                                disabledDate={(current) => current && current.isBefore(dayjs(), 'day')}
                            />
                        </Form.Item>
                    </div>
                </div>
                <Form.Item
                    label="Ảnh bìa"
                    name="coverImage"
                    valuePropName="fileList"
                    getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
                    rules={[{ required: true, message: 'Vui lòng upload ảnh bìa' }]}
                >
                    <Upload listType="picture" beforeUpload={() => false}>
                        <Button icon={<UploadOutlined />}>Tải lên</Button>
                    </Upload>
                </Form.Item>

                <Form.Item
                    label="Tóm tắt"
                    name="summary"
                    rules={[{ required: true, message: 'Vui lòng nhập tóm tắt bài viết' }]}
                >
                    <Input.TextArea rows={3} placeholder="Nhập tóm tắt bài viết" />
                </Form.Item>

                <Form.Item
                    label="Nội dung"
                    required
                    rules={[
                        {
                            validator: () => {
                                if (!content) return Promise.reject('Vui lòng nhập nội dung bài viết!');
                                return Promise.resolve();
                            },
                        },
                    ]}
                >
                    <Editor
                        onEditorChange={handleEditorChange}
                        apiKey='5o040oempq7odh2w4oixd051gxzc9f2r91rk9epg978xn09s'
                        init={{
                            height: 300,
                            width: '100%',
                            menubar: false,
                            branding: false,
                            statusbar: false,
                            plugins: [
                                'advlist autolink lists link image charmap print preview anchor',
                                'searchreplace visualblocks code fullscreen',
                                'insertdatetime media table paste code help wordcount'
                            ],
                            toolbar:
                                'undo redo | formatselect | bold italic backcolor | \
                    alignleft aligncenter alignright alignjustify | \
                    bullist numlist outdent indent | removeformat | help'
                        }}
                    />
                </Form.Item>
            </Form>

        </Modal>
    );
};

export default BlogModal;


