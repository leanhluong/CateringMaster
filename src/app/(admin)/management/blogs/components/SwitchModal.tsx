import axiosInstance from "@/api/axiosInstance";
import { Button, message, Modal } from "antd";
import { useState } from "react";

const ModalChangeStatus = ({ open, onCancel, onOk }: any) => {
    const [loading, setLoading] = useState(false)

    const handleChange = async () => {
        try {
            setLoading(true)
            await axiosInstance.put(`Post/ChangeStatusPost?PostID=${open?.postID}&IsPublic=${open?.isPublic ? false : true}`)
            message.open({
                content: 'Thay đổi trạng thái thành công!',
                type: 'success',
                style: {
                    marginTop: '10vh',
                },
            })
            onOk()
            onCancel()
        } catch (error) {
            message.open({
                content: 'Thay đổi trạng thái thất bại!',
                type: 'error',
                style: {
                    marginTop: '10vh',
                },
            })
        } finally {
            setLoading(false)
        }
    }

    const footer = () => {
        return (
            <div style={{ display: 'flex', justifyContent: 'end' }}>
                <Button className="" style={{ marginRight: '10px' }} shape='round' onClick={() => onCancel()}>
                    Đóng
                </Button>
                <Button className="" type="primary" shape='round' onClick={() => handleChange()} loading={loading}>
                    Đồng ý
                </Button>
            </div>
        )
    }
    return (
        <Modal
            open={!!open}
            onCancel={onCancel}
            footer={footer}
            width={600}
            style={{ marginTop: '200px' }}
        >
            <div style={{ fontSize: '18px', fontWeight: '500' }}>
                {
                    open?.isPublic
                        ? 'Bạn có chắc muốn tắt bài viết này không?'
                        : 'Bạn có chắc muốn bật bài viết này không?'
                }
            </div>
        </Modal>
    )

}

export default ModalChangeStatus;