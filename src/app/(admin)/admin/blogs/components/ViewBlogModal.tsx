import React, { useEffect, useState } from 'react';
import { Modal, Typography, Skeleton, Image, message } from 'antd';
import axiosInstance from '@/api/axiosInstance';

const { Title, Paragraph } = Typography;

const ViewBlogModal = ({ id, handleModalCancel }: any) => {
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState({
        title: '',
        summary: '',
        content: '',
        coverImageUrl: ''
    });

    const getPostDetail = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/Post/GetPostDetail', {
                params: {
                    PostID: id,
                },
            });
            setDetail(response.data.object);
        } catch (error) {
            console.error('Error:', error);
            message.error('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            getPostDetail();
        }
    }, [id]);

    return (
        <Modal
            title="Xem bài viết"
            open={true}
            onCancel={handleModalCancel}
            style={{ marginTop: '-80px' }}
            width={800}
            footer={null}
        >
            {loading ? (
                <Skeleton active paragraph={{ rows: 4 }} />
            ) : (
                <div style={{ padding: '16px' }}>
                    <h1>{detail.title}</h1>
                    <Paragraph type="secondary" italic>
                        {detail.summary}
                    </Paragraph>
                    {detail.coverImageUrl && (
                        <Image
                            src={detail.coverImageUrl}
                            alt="Ảnh bìa"
                            style={{ width: '100%', marginBottom: '16px' }}
                            preview={false}
                        />
                    )}
                    <div
                        dangerouslySetInnerHTML={{ __html: detail.content }}
                        style={{ fontSize: '16px', lineHeight: '1.8' }}
                    />
                </div>
            )}
        </Modal>
    );
};

export default ViewBlogModal;
