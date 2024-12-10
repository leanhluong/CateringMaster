import { Modal, Input, Button, Form, Select, Row, Col } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import fetcher from '@/api/fetcher';

const { Option } = Select;

interface CreateMealShiftModalProps {
  visible: boolean;
  onOk: (values: any) => void;
  onCancel: () => void;
  menuCateID: any;
}

const CreateMealShiftModal = ({ visible, onCancel, onOk, menuCateID }: CreateMealShiftModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
	const [data, setData] = useState<any[]>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 0,
	});
  const [form] = Form.useForm();

  
  const getAllCate = async () => {
		try {
			const response = await fetcher(
				`/api/Menu/GetListDishCateByMenuCate?MenuCateID=${params.CategoryID}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result?.object || []);
      console.log("data", data);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

  const handleOk = () => {
    form.validateFields().then((values) => {
      const payload = {
        name: values.name,
        minValue: Number(values.minPrice),
        maxValue: Number(values.maxPrice),
        menuCateID: menuCateID,
        menuDishCates: values.menuDishCates.map((item: any) => ({
          dishCategoryID: Number (item.dishCategoryID), 
          quantity: Number(item.quantity),
          ratio: Number(item.ratio),
        })),
      };
      onOk(payload);
      form.resetFields();
    });
  };

  const handleCancel = () => {
    onCancel();
    form.resetFields();
  };

  useEffect(() => {
		if (visible) {
      getAllCate();
		}
	  }, [visible]);

  return (
    <Modal
      title="Tạo ca ăn mới"
      open={visible}
      onCancel={handleCancel}
      onOk={handleOk}
      width='60%'
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button key="create" type="primary" onClick={() => form.submit()}>
          Tạo
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" onFinish={handleOk}>
        <Form.Item
          name="name"
          label="Tên ca ăn"
          rules={[{ required: true, message: 'Vui lòng nhập tên ca ăn' }]}
        >
          <Input placeholder="Nhập tên ca ăn" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Khoảng giá thấp nhất"
              name="minPrice"
              rules={[{ required: true, message: 'Vui lòng nhập giá thấp nhất' }]}
            >
              <Input placeholder="Nhập giá thấp nhất" type="number" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Khoảng giá cao nhất"
              name="maxPrice"
              rules={[{ required: true, message: 'Vui lòng nhập giá cao nhất' }]}
            >
              <Input placeholder="Nhập giá cao nhất" type="number" />
            </Form.Item>
          </Col>
        </Row>

        <Form.List name="menuDishCates">
          {(fields, { add, remove }) => (
            <>
              <Row gutter={16} className="font-bold ">
                <Col span={10}>Loại món ăn</Col>
                <Col span={6}>Tỉ lệ (%)</Col>
                <Col span={6}>Số lượng</Col>
                <Col span={2}></Col>
              </Row>

              {fields.map(({ key, name }) => (
                <Row key={key} gutter={16} align="middle" className="mb-2 mt-4 items-center ">
                  <Col span={10}>
                    <Form.Item
                      name={[name, 'dishCategoryID']}
                      rules={[{ required: true, message: 'Vui lòng chọn loại món ăn' }]}
                    >
                      <Select placeholder="Chọn loại món ăn">
                        {data?.map((option) => (
                          <Option key={option.dishCategoryID} value={option.dishCategoryID}>
                            {option.dishCategoryName}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>

                  <Col span={6}>
                    <Form.Item
                      name={[name, 'ratio']}
                      rules={[{ required: true, message: 'Vui lòng nhập tỉ lệ' }]}
                    >
                      <Input placeholder="Nhập tỉ lệ" type="number" />
                    </Form.Item>
                  </Col>

                  <Col span={6}>
                    <Form.Item
                      name={[name, 'quantity']}
                      rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
                    >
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
