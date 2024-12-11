import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Table, message, Select, Row, Col, DatePicker, Tooltip } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';

const { Option } = Select;

interface MealCate {
    mealCateID: number;
    menuGroupID: number;
    mealCateName: string;
    subMealCate: MealCate[];
}

interface MealShift {
    mealCateID: number;
    quantity: number;
    price: number;
    menuType: string;
    selectedMealItems: number[];
}

const ContractMealModal = ({ open, handleModalCancel, idCustomerEdit, onFinish }: any) => {
    const [isLoading, setLoading] = useState(true);
    const [data, setData] = useState<MealCate[]>([]);
    const [mealShifts, setMealShifts] = useState<MealShift[]>([]);
    const [form] = Form.useForm();
    const { RangePicker } = DatePicker;

    const getListMealCate = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('MealShift/GetListMealCate');
            setData(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const [isMealItemsModalVisible, setMealItemsModalVisible] = useState(false);
    const [selectedMealCateID, setSelectedMealCateID] = useState<number | null>(null);

    const openMealItemsModal = (mealCateID: number) => {
        setSelectedMealCateID(mealCateID);
        setMealItemsModalVisible(true);
    };

    const handleMealItemsModalCancel = () => {
        setMealItemsModalVisible(false);
    };

    const handleMealItemSelection = (selectedItems: any) => {
        if (selectedMealCateID !== null) {
            setMealShifts((prevShifts) =>
                prevShifts.map((shift) =>
                    shift.mealCateID === selectedMealCateID
                        ? { ...shift, selectedMealItems: selectedItems }
                        : shift
                )
            );
        }
        handleMealItemsModalCancel();
    };

    const createMealShift = async (formData: any) => {
        try {
            const requestData = {
                customerID: idCustomerEdit,
                contractCode: formData.contractCode,
                startDate: formData.dateRange[0].format("YYYY-MM-DD"),
                endDate: formData.dateRange[1].format("YYYY-MM-DD"),
                mealShift: mealShifts.map((shift) => ({
                    mealCateID: shift.mealCateID,
                    estimatedQuantity: shift.quantity,
                    price: shift.price,
                    menuType: shift.menuType,
                    mealItems: shift.selectedMealItems,
                })),
                notes: formData.notes,
            };
            const response = await axiosInstance.post('MealShift/AddMealShiftForCus', requestData);
            if (response?.data?.statusCode === 200) {
                message.success('Tạo ca ăn thành công!');
                onFinish();
                handleModalCancel();
            } else {
                message.error(response?.data?.object);
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        getListMealCate();
    }, []);

    const columns = [
        {
            title: 'Ca ăn',
            dataIndex: 'mealCateName',
            key: 'mealCateName',
            render: (text: string) => <div>{text}</div>,
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (_: any, record: MealCate) => (
                <div>
                    <span>{record.subMealCate?.length ? 10 : 5} </span>
                </div>
            ),
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
            render: (_: any, record: MealCate) => (
                <div>
                    <span>{record.subMealCate?.length ? 20000 : 10000} </span>
                </div>
            ),
        },
        {
            title: 'Loại Menu',
            dataIndex: 'menuType',
            key: 'menuType',
            render: (_: any, record: MealCate) => (
                <Tooltip title="Chọn loại menu">
                    <Button
                        icon={<PlusOutlined />}
                        onClick={() => openMealItemsModal(record.mealCateID)}
                    />
                </Tooltip>
            ),
        },
    ];

    return (
        <Modal
            title="Tạo ca ăn theo hợp đồng"
            open={open}
            onCancel={handleModalCancel}
            style={{ marginTop: '-80px' }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={createMealShift}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <Form.Item
                        name="contractCode"
                        rules={[{ required: true, message: 'Vui lòng nhập mã hợp đồng' }]}>
                        <Input placeholder="Nhập mã hợp đồng" style={{ width: '30%' }} />
                    </Form.Item>
                    <Form.Item
                        name="dateRange"
                        rules={[{ required: true, message: 'Vui lòng chọn ngày bắt đầu và kết thúc' }]}>
                        <RangePicker format="YYYY-MM-DD" style={{ width: '100%' }} />
                    </Form.Item>
                </div>

                <Table
                    columns={columns}
                    dataSource={data}
                    rowKey="mealCateID"
                    pagination={false}
                    loading={isLoading}
                    bordered
                />

                <div className="flex justify-end gap-6" style={{ marginTop: 16 }}>
                    <Button onClick={handleModalCancel}>Hủy</Button>
                    <Button htmlType="submit" type="primary">Tạo</Button>
                </div>
            </Form>

            {isMealItemsModalVisible && selectedMealCateID && (
                <MealItemsModal
                    mealCateID={selectedMealCateID}
                    onCancel={handleMealItemsModalCancel}
                    onSelect={handleMealItemSelection}
                />
            )}
        </Modal>
    );
};

const MealItemsModal = ({ mealCateID, onCancel, onSelect }: any) => {
    const [menuItems, setMenuItems] = useState<any[]>([]);
    const [selectedCơm, setSelectedCơm] = useState<any[]>([]);
    const [selectedNước, setSelectedNước] = useState<any[]>([]);
    const [selectedPhụ, setSelectedPhụ] = useState<any[]>([]);
    const [mealTypes, setMealTypes] = useState<any[]>([]);

    useEffect(() => {
        const mockMenuItems = [
            { id: 1, name: 'Cơm xuất' },
            { id: 2, name: 'Món nước' },
            { id: 3, name: 'Món phụ' },
        ];
        const mockMealTypes = {
            'Cơm xuất': [{ id: 1, name: 'Suất cơm 1' }, { id: 2, name: 'Suất cơm 2' }],
            'Món nước': [{ id: 3, name: 'Suất nước 1' }],
            'Món phụ': [{ id: 4, name: 'Suất phụ 1' }],
        };

        setMenuItems(mockMenuItems);
        // setMealTypes(mockMealTypes)
    }, []);

    const handleMenuChange = (type: string, value: any[]) => {
        if (type === 'Cơm xuất') {
            setSelectedCơm(value);
        } else if (type === 'Món nước') {
            setSelectedNước(value);
        } else if (type === 'Món phụ') {
            setSelectedPhụ(value);
        }
    };

    return (
        <Modal
            title="Chọn loại menu và suất ăn"
            open={true}
            onCancel={onCancel}
            onOk={() => onSelect({
                Cơm: selectedCơm,
                Nước: selectedNước,
                Phụ: selectedPhụ
            })}
            width={800}
        >
            {/* Tạo bảng với 2 cột: Tên menu và Dropdown */}
            <Table
                rowKey={(record) => record.id}
                pagination={false}
                dataSource={menuItems}
                bordered
                showHeader={false}
                columns={[
                    {
                        title: 'Loại Menu',
                        render: (text: any, record: any) => (
                            <div>{record.name}</div>
                        ),
                    },
                    {
                        title: 'Chọn Suất Ăn',
                        render: (text: any, record: any) => {
                            let selectedValue: any[] = [];
                            let mealType: string = '';

                            if (record.name === 'Cơm xuất') {
                                selectedValue = selectedCơm;
                                mealType = 'Cơm xuất';
                            } else if (record.name === 'Món nước') {
                                selectedValue = selectedNước;
                                mealType = 'Món nước';
                            } else if (record.name === 'Món phụ') {
                                selectedValue = selectedPhụ;
                                mealType = 'Món phụ';
                            }

                            return (
                                <Select
                                    mode="multiple"
                                    placeholder={`Chọn suất ăn ${record.name}`}
                                    value={selectedValue}
                                    onChange={(value) => handleMenuChange(mealType, value)}
                                    style={{ width: '100%' }}
                                >
                                    {mealTypes[record.name]?.map((type: any) => (
                                        <Option key={type.id} value={type.id}>
                                            {type.name}
                                        </Option>
                                    ))}
                                </Select>
                            );
                        },
                    },
                ]}
            />
        </Modal>
    );
};

export default ContractMealModal;
