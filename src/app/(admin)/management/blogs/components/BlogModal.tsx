import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, DatePicker, Upload, Button, message, Image } from 'antd';
import { CameraOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import '../../../../../styles/globals.css'
import axiosInstance from '@/api/axiosInstance';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

const BlogModal = ({ id, open, handleModalCancel, initialValues = {}, isView }: any) => {
    const [form] = Form.useForm();
    const [content, setContent] = useState();
    const [detail, setDetail] = useState({} as any);
    const [image, setImage] = useState<any>()

    const getPostDetail = async () => {
        try {
            const response = await axiosInstance.get('/Post/GetPostDetail', {
                params: {
                    PostID: id,
                },
            });
            setDetail(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        if (id) {
            getPostDetail();
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            const date = dayjs(open.publishDate, "YYYY-MM-DD")
            form.setFieldsValue({
                ...open,
                publishDate: date.add(24, "hour"),
                summary: detail?.summary,
            })
            setImage(detail?.coverImageUrl);
            setContent(detail?.content);
        }
    }, [detail, form, open]);

    const handleBeforeUpload = (img: any) => {
        const allowedImageTypes = ["image/jpeg", "image/png", "image/gif"]
        const isAllowedType = allowedImageTypes.includes(img.type)
        if (!isAllowedType) {
            message.open({
                content: 'Vui lòng chọn file hình ảnh đúng định dạng (JPG, PNG, GIF).',
                type: 'error',
                style: {
                    marginTop: '10vh',
                },
            })
        } else {
            setImage(URL.createObjectURL(img))
        }
        return isAllowedType ? false : Upload.LIST_IGNORE
    }


    const handleSubmit = (values: any) => {
        if (!!id) {
            updatePost(values)
        } else {
            createPost(values)
        }
    }


    const createPost = async (data: any) => {
        try {
            const file = data.coverImage.file;
            const formData = new FormData();
            formData.append("file", file);
            const response2 = await axiosInstance.post('File/UploadFileCloudinary', formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                })
            const imageUrl = response2.data.object
            const value2 = { ...data, content: content, publishDate: dayjs(data.publishDate.$d).format(), coverImageUrl: imageUrl }
            const response = await axiosInstance.post('Post/CreatePost', value2);
            if (response?.data?.statusCode === 200) {
                message.success('Thêm bài viết thành công !');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    const handleEditorChange = (event: any, editor: any) => {
        const data = editor.getData();
        setContent(data);
        console.log(data);
    };

    const updatePost = async (data: any) => {
        try {
            let url = ''
            if (!!data.coverImage) {
                const file = data.coverImage.file;
                const formData = new FormData();
                formData.append("file", file);
                const response2 = await axiosInstance.post('File/UploadFileCloudinary', formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    })
                url = response2.data.object
            }

            const value2 = {
                postID: id,
                title: detail?.title,
                ...data,
                isPublic: detail?.isPublic,
                content: content,
                publishDate: dayjs(data.publishDate.$d).format(),
                coverImageUrl: data.coverImage ? url : detail?.coverImageUrl
            }

            const response = await axiosInstance.put('Post/UpdatePost', value2);
            if (response?.data?.statusCode === 200) {
                message.success('Sửa bài viết thành công !');
                handleModalCancel();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }

    return (
        <Modal
            title={id ? "Chỉnh sửa bài viết" : "Tạo bài viết"}
            open={true}
            onCancel={handleModalCancel}
            style={{ marginTop: "-80px" }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleSubmit}>
                <Form.Item
                    label="Tiêu đề"
                    name="title"
                    rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
                >
                    <Input placeholder="Nhập tiêu đề bài viết" />
                </Form.Item>
                <div><span style={{ color: 'red' }}>*</span>Ảnh</div>
                <div className="flex justify-between" style={{ marginBottom: '20px' }}>
                    <div className="w-1/2 pr-2" style={{ display: 'flex', alignItems: 'center' }}>
                        {!!image && <Image src={image} alt='logo' width={100} />}
                        {
                            isView ? null
                                : <Form.Item
                                    name="coverImage"
                                    rules={[{ required: !id, message: 'Vui lòng upload ảnh' }]}
                                >
                                    <Upload.Dragger
                                        className="dragger"
                                        beforeUpload={file => handleBeforeUpload(file)}
                                        style={{ width: '150px', height: '150px', border: 'none' }}
                                        accept="image/*"
                                        multiple={false}
                                        maxCount={1}
                                        fileList={[]}
                                    >
                                        <CameraOutlined className="fs-20" />
                                    </Upload.Dragger>
                                </Form.Item>
                        }
                    </div>
                    <div className="w-1/2 pl-2">
                        <Form.Item
                            label="Ngày công bố"
                            name="publishDate"
                            rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
                        >
                            <DatePicker
                                placeholder='Chọn ngày'
                                style={{ width: '100%' }}
                                disabledDate={(current) => current && current.isBefore(dayjs(), 'day')}
                                format="YYYY-MM-DD"
                            />
                        </Form.Item>
                    </div>
                </div>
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
                            required: true, message: 'Vui lòng nhập nội dung bài viết'
                        },
                    ]}
                >
                    <CKEditor
                        editor={ClassicEditor}
                        data={content || ''}
                        onChange={handleEditorChange}
                        config={{
                            toolbar: [
                                'heading',
                                '|',
                                'bold',
                                'italic',
                                'link',
                                'bulletedList',
                                'numberedList',
                                'blockQuote',
                                '|',
                                'imageUpload',
                                'insertTable',
                                'mediaEmbed',
                                '|',
                                'undo',
                                'redo',
                            ],
                            heading: {
                                options: [
                                    { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
                                    { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                                    { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                                    { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
                                ],
                            },
                            ckfinder: {
                                uploadUrl: 'http://localhost:6322/api/File/UploadImagePost',
                            },
                        }}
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

export default BlogModal;


