import React from 'react';
import { Modal, Form, Input } from 'antd';
import fetcher from '@/api/fetcher';

interface AddMenuCateModalProps {
  visible: boolean;
  onOk: (values: String) => void;
  onCancel: () => void;
}

const AddMenuCateModal = ({ visible, onOk, onCancel } :AddMenuCateModalProps)   => {
  const [form] = Form.useForm();

  const handleOk = async () => {
    form.validateFields().then((values) => {
      onOk(values);
      form.resetFields();
    });
  };

  return (
    <Modal
      title="Thêm loại thực đơn"
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText="Thêm"
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Tên loại thực đơn"
          name="name"
          rules={[{ required: true, message: 'Vui lòng nhập tên loại thực đơn' }]}
        >
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddMenuCateModal;
