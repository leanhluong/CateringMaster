import axiosInstance from "@/api/axiosInstance";
import { Button, Col, Form, message, Modal, Row, Space, Input } from "antd";
import { useEffect, useState } from "react";

const OrderCancelModal = ({ open, onClose, order }: any) => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleAddUser = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields()

      const response = await axiosInstance.post('/Order/CancelSpecificOrder', {
        orderID: order.orderID,
        notes: values.reason,
      });

      if (response?.data?.isError) {
        message.error(response?.data?.object)
        return;
      }
      message.success("Hủy đơn hàng thành công")
      onClose();
    } catch (error) {
      console.error('Error adding user:', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
      form.resetFields(); // Clear form fields when modal is closed
  }, [order])
  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={<div className='text-center'>Xác nhận hủy đơn hàng</div>}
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
          <Col span={6}>
            Đơn hàng:
          </Col>
          <Col span={18}>
            <div><b>{order?.orderCode}</b></div>
          </Col>
          <Col span={24}>Hãy nhập lý do hủy</Col>
          <Col span={24}>
            <Form.Item name="reason"
              rules={[{ required: true, message: 'Vui lòng nhập lý do' },
              {
                validator: (_, value) => {
                  if (value && !value.trim()) {
                    return Promise.reject(new Error('Vui lòng nhập lý do'));
                  }
                  return Promise.resolve();
                },
              },]}>
              <Input.TextArea placeholder='Lý do hủy' />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
};
export default OrderCancelModal;