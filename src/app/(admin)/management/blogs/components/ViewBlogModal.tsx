import React, { useEffect, useState } from 'react';
import { Modal, Typography, Skeleton } from 'antd';
import axiosInstance from '@/api/axiosInstance';

const { Title, Paragraph } = Typography;

const ViewBlogModal = ({ id, handleModalCancel }: any) => {
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState({
        title: '',
        summary: '',
        content: '',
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
            console.error('Error fetching data:', error);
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
                    <Title level={2}>{detail.title}</Title>
                    <Paragraph type="secondary" italic>
                        {detail.summary}
                    </Paragraph>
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
