import React, { useEffect, useState } from 'react';
import { Image, Button, Col, Form, Input, InputNumber, message, Modal, Row, Space, Upload } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import { Copy } from 'iconoir-react';
import { CameraOutlined, UploadOutlined } from '@ant-design/icons';

interface MenuOrder {
    menuOrderID: string | undefined,
    actualQuantity: any | undefined,
    totalPrice: any | undefined,
}


const OrderConfirmComplete = ({ open, onClose, order }: any) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [menuOrder, setMenuOrder] = useState<MenuOrder[]>([])
    const [image, setImage] = useState<any>()

    const handleAddUser = async () => {
        try {
            setLoading(true);
            const values = await form.validateFields()

            let url = ''
            const file = values.deliveryNoteImage.file;
            const formData = new FormData();
            formData.append("file", file);
            const response2 = await axiosInstance.post('File/UploadFileCloudinary', formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                })
            url = response2.data.object

            const response = await axiosInstance.post('/Order/ConfirmComplele', {
                orderID: order.orderID,
                notes: values.notes,
                menus: menuOrder,
                deliveryNoteImage: url
            });

            if (response?.data?.isError) {
                console.error(response.data.message);
                return;
            }
            message.success("Xác nhận đơn hàng thành công")
            onClose();
        } catch (error) {
            console.error('Error adding user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBeforeUpload = (img: any) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
        if (!allowedTypes.includes(img.type)) {
            message.error('Please upload an image in JPG, PNG, or GIF format.');
            return Upload.LIST_IGNORE;
        }
        setImage(URL.createObjectURL(img));
        return false; // Prevent default upload behavior
    };

    useEffect(() => {
        order?.orderDetail?.forEach((i: any, idx: number) => {
            form.setFieldsValue({
                [`actualQuantity_${idx}`]: i?.actualQuantity
            })
        })
        setMenuOrder(
            order?.orderDetail?.map((i: any) => ({
                menuOrderID: i?.menuOrderID,
                actualQuantity: i?.actualQuantity,
                totalPrice: i?.totalPrice
            }))
        )
    }, [])

    return (
        <Modal
            open={open}
            onCancel={onClose}
            title={<div className='text-center'>Xác nhận đơn hàng</div>}
            centered
            footer={
                <Space>
                    <Button onClick={() => onClose()}>Đóng</Button>
                    <Button
                        type='primary'
                        loading={loading}
                        onClick={() => handleAddUser()}
                    >
                        Xác nhận
                    </Button>
                </Space>
            }
        >
            <Form form={form}>
                <Row gutter={[8, 8]}>
                    {
                        order?.orderDetail?.map((i: any, idx: number) =>
                            <>
                                <Col span={6}>
                                    <div>{i?.mealName}</div>
                                    <div>({i?.price}/suất)</div>
                                </Col>
                                <Col span={7}>
                                    <div>Số lượng đã giao</div>
                                    <div>{i?.estimatedQuantity} suất</div>
                                </Col>
                                <Col span={11}>
                                    <Form.Item
                                        name={`actualQuantity_${idx}`}
                                        rules={[
                                            { required: true, message: "Thông tin không được để trống" },
                                            ({ getFieldValue }) => ({
                                                validator(_, value) {
                                                    if (!value || value - 1 < i?.estimatedQuantity) {
                                                        return Promise.resolve();
                                                    }
                                                    return Promise.reject(new Error("Số lượng thực tế không thể lớn hơn số lượng ước lượng"));
                                                },
                                            }),
                                        ]}
                                    >

                                        <InputNumber
                                            placeholder='Số lượng đã ăn '
                                            style={{ width: "100%" }}
                                            onChange={(e: any) => {
                                                const copyMenuOrder = [...menuOrder]
                                                const index = copyMenuOrder.findIndex((m: MenuOrder) => m.menuOrderID === i?.menuOrderID)
                                                const item = copyMenuOrder.find((m: MenuOrder) => m.menuOrderID === i?.menuOrderID)
                                                copyMenuOrder.splice(index, 1, {
                                                    menuOrderID: item?.menuOrderID,
                                                    actualQuantity: e,
                                                    totalPrice: i.price * e
                                                })
                                                setMenuOrder(copyMenuOrder)
                                            }}
                                        />
                                    </Form.Item>
                                </Col>
                            </>
                        )
                    }
                    <Col span={24}>
                        <div className="w-1/2 pr-2" style={{ display: 'flex', alignItems: 'center' }}>
                            {!!image && <Image src={image} alt='logo' width={100} />}
                            <Form.Item
                                name="deliveryNoteImage"
                                rules={[{ required: true, message: 'Vui lòng upload ảnh' }]}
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
                        </div>
                    </Col>
                    <Col span={24}>
                        <Form.Item name="notes">
                            <Input.TextArea placeholder='Ghi chú' />
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Modal>
    )
};
export default OrderConfirmComplete;