import React, { useEffect, useState } from 'react';
import { Button, Col, Form, Input, InputNumber, message, Modal, Row, Space } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import { Copy } from 'iconoir-react';

interface MenuOrder {
    menuOrderID: string | undefined,
    actualQuantity: any | undefined,
    totalPrice: any | undefined
}


const OrderConfirmComplete = ({ open, onClose, order }: any) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [menuOrder, setMenuOrder] = useState<MenuOrder[]>([])

    const handleAddUser = async () => {
        try {
            setLoading(true);
            const values = await form.validateFields()
            const response = await axiosInstance.post('/Order/ConfirmComplele', {
                orderID: order.orderID,
                notes: values.notes,
                menus: menuOrder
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
                                <Col span={8}>
                                    <div>{i?.mealName}</div>
                                    <div className='text-center'>({i?.price}/suất)</div>
                                </Col>
                                <Col span={16}>
                                    <Form.Item
                                        name={`actualQuantity_${idx}`}
                                        rules={[
                                            { required: true, message: "Thông tin không được để trống" }
                                        ]}
                                    >
                                        <InputNumber
                                            placeholder='Số lượng'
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