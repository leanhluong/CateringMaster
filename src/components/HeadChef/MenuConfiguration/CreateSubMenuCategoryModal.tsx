import { Modal, Input, Button, Form, Select, Row, Col } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Option } = Select;

interface CreateMealShiftModalProps {
  visible: boolean;
  onOk: (values: any) => void;
  onCancel: () => void;
}

const CreateMealShiftModal = ({ visible, onCancel, onOk }: CreateMealShiftModalProps) => {
  const [form] = Form.useForm();

  const handleOk = () => {
    form.validateFields().then((values) => {
      onOk(values);
      form.resetFields();
    });
  };

  const handleCancel = () => {
    onCancel();
    form.resetFields();
  };

  const dishOptions = [
    'Món mặn chính',
    'Món mặn phụ',
    'Món rau (xào/luộc)',
    'Món canh',
    'Cơm',
    'Món tráng miệng',
  ];

  return (
    <Modal
      title="Tạo ca ăn mới"
      open={visible}
      onCancel={handleCancel}
      onOk={handleOk}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button key="create" type="primary" onClick={() => form.submit()}>
          Tạo
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" onFinish={onOk}>
        <Form.Item
          name="name"
          label="Tên ca ăn"
          rules={[{ required: true, message: 'Vui lòng nhập tên ca ăn' }]}
        >
          <Input placeholder="Nhập tên ca ăn" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Khoảng giá thấp nhất" name="minPrice">
              <Input placeholder="Nhập giá thấp nhất" type="number" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Khoảng giá cao nhất" name="maxPrice">
              <Input placeholder="Nhập giá cao nhất" type="number" />
            </Form.Item>
          </Col>
        </Row>

        <Form.List name="menuDishCates">
          {(fields, { add, remove }) => (
            <>
              <Row gutter={16} className="font-bold">
                <Col span={10}>Loại món ăn</Col>
                <Col span={6}>Tỉ lệ (%)</Col>
                <Col span={6}>Số lượng</Col>
                <Col span={2}></Col>
              </Row>

              {fields.map(({ key, name  }) => (
                <Row key={key} gutter={16} align="middle" className="mb-2">
                  <Col span={10}>
                    <Form.Item name={[name, 'dishType']} >
                      <Select placeholder="Chọn loại món ăn">
                        {dishOptions.map((option, idx) => (
                          <Option key={idx} value={option}>
                            {option}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>

                  <Col span={6}>
                    <Form.Item name={[name, 'ratio']} >
                      <Input placeholder="Nhập tỉ lệ" type="number" />
                    </Form.Item>
                  </Col>

                  <Col span={6}>
                    <Form.Item name={[name, 'quantity']} >
                      <Input placeholder="Nhập số lượng" type="number" />
                    </Form.Item>
                  </Col>

                  <Col span={2}>
                    <MinusCircleOutlined onClick={() => remove(name)} />
                  </Col>
                </Row>
              ))}

              <Form.Item>
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  Thêm món ăn
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
};

export default CreateMealShiftModal;
