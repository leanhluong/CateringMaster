import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Checkbox, Table, message, DatePicker } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import { getCookie } from 'cookies-next';
import dayjs from 'dayjs';

interface MealCate {
    mealCateID: number;
    menuGroupID: number;
    mealCateName: string;
    subMealCate: MealCate[];
}

const EatModal = ({ id, open, handleModalCancel, idCustomerEdit, onFinish }: any) => {
    const [isLoading, setLoading] = useState(true);
    const [data, setData] = useState<MealCate[]>([]);
    const [detail, setDetail] = useState({} as any);
    const [form] = Form.useForm();
    const [contractID, setContractID] = useState<string | undefined>();
    const [selectedShifts, setSelectedShifts] = useState<{ [key: number]: boolean }>({});
    // const customerID = getCookie("customerID")?.toString() ?? "";

    const handleCheckboxChange = (mealCateID: number, checked: boolean) => {
        setSelectedShifts((prev) => ({ ...prev, [mealCateID]: checked }));
    };

    const getDetailMealShift = async () => {
        try {
            const response = await axiosInstance.get("MealShift/GetDetailMealShift", {
                params: {
                    CustomerID: idCustomerEdit,
                },
            });

            const mealData = response?.data?.object || {};
            const mealShifts = mealData?.mealShift || [];
            console.log("mealData", mealData);

            form.setFieldsValue({
                startDate: dayjs(mealData?.startDate),
                endDate: dayjs(mealData?.endDate),
            });

            setDetail(mealData);
            setContractID(mealData?.contractID);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    console.log("detail", detail);


    useEffect(() => {
        if (idCustomerEdit) {
            getDetailMealShift();
        }
    }, [idCustomerEdit]);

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

    useEffect(() => {
        getListMealCate();
    }, []);

    const createMealShift = async (formData: any) => {
        try {
            const startDate = formData.startDate.format("YYYY-MM-DD");
            const endDate = formData.endDate.format("YYYY-MM-DD");
            const selectedMealShifts = data
                .filter((mealCate: MealCate) => selectedShifts[mealCate.mealCateID])
                .map((mealCate: MealCate) => ({
                    mealCateID: mealCate.mealCateID,
                    menuGroupID: mealCate.menuGroupID,
                    estimatedQuantity: formData[mealCate.mealCateID]?.quantity,
                    price: formData[mealCate.mealCateID]?.price,
                }));

            if (selectedMealShifts.length === 0) {
                message.error('Vui lòng chọn ít nhất một ca ăn');
                return;
            }
            const requestData = {
                customerID: idCustomerEdit,
                startDate: startDate,
                contractCode: formData.contractCode,
                endDate: endDate,
                mealShift: selectedMealShifts,
                notes: '',
            };
            const response = await axiosInstance.post('MealShift/AddMealCateForCus', requestData);
            if (response?.data?.statusCode === 200) {
                message.success('Tạo ca ăn thành công!');
                onFinish()
                handleModalCancel();
            } else {
                message.error(response?.data?.object);
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const updateMealShift = async (formData: any) => {
        try {
            const startDate = formData.startDate.format("YYYY-MM-DD");
            const endDate = formData.endDate.format("YYYY-MM-DD");
            const selectedMealShifts = data
                .filter((mealCate: MealCate) => selectedShifts[mealCate.mealCateID])
                .map((mealCate: MealCate) => ({
                    mealCateID: mealCate.mealCateID,
                    menuGroupID: mealCate.menuGroupID,
                    estimatedQuantity: formData[mealCate.mealCateID]?.quantity,
                    price: formData[mealCate.mealCateID]?.price,
                }));

            if (selectedMealShifts.length === 0) {
                message.error('Vui lòng chọn ít nhất một ca ăn');
                return;
            }
            const requestData = {
                contractID: contractID,
                startDate: startDate,
                contractCode: formData.contractCode,
                endDate: endDate,
                mealShift: selectedMealShifts,
                notes: '',
            };
            const response = await axiosInstance.post('MealShift/UpdateMealShift', requestData);
            if (response?.data?.statusCode === 200) {
                message.success('Cập nhật ca ăn thành công!');
                onFinish()
                handleModalCancel();
            } else {
                message.error(response?.data?.object);
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleSubmit = (values: any) => {
        if (!!idCustomerEdit) {
            updateMealShift(values)
        } else {
            createMealShift(values)
        }
    }

    const validateStartDate = (_: any, value: any) => {
        const endDate = form.getFieldValue('endDate');
        if (endDate && value && value.isAfter(endDate)) {
            return Promise.reject('Ngày bắt đầu phải nhỏ hơn ngày kết thúc');
        }
        return Promise.resolve();
    };

    const validateEndDate = (_: any, value: any) => {
        const startDate = form.getFieldValue('startDate');
        if (startDate && value && value.isBefore(startDate)) {
            return Promise.reject('Ngày kết thúc phải lớn hơn ngày bắt đầu');
        }
        return Promise.resolve();
    };

    const columns = [
        {
            title: 'Ca ăn',
            dataIndex: 'mealCateName',
            key: 'mealCateName',
            render: (text: string, record: MealCate) => (
                <div>
                    <Checkbox
                        checked={selectedShifts[record.mealCateID] || false}
                        onChange={(e) => handleCheckboxChange(record.mealCateID, e.target.checked)}
                    >
                        {record.mealCateName}
                    </Checkbox>
                </div>
            ),
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (_: any, record: MealCate) => (
                <div>
                    {selectedShifts[record.mealCateID] && (
                        <Form.Item
                            name={[record.mealCateID, 'quantity']}
                            rules={[{ required: true, message: 'Nhập số lượng' }]}
                        >
                            <Input type="number" placeholder="Số lượng" />
                        </Form.Item>
                    )}
                </div>
            ),
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
            render: (_: any, record: MealCate) => (
                <div>
                    {selectedShifts[record.mealCateID] && (
                        <Form.Item
                            name={[record.mealCateID, 'price']}
                            rules={[{ required: true, message: 'Nhập giá' }]}
                        >
                            <Input type="number" placeholder="Giá" />
                        </Form.Item>
                    )}
                </div>
            ),
        }
    ]

    return (
        <Modal
            title={idCustomerEdit ? "Chỉnh sửa ca ăn theo hợp đồng" : "Tạo ca ăn theo hợp đồng"}
            open={open}
            onCancel={handleModalCancel}
            style={{ marginTop: '-80px' }}
            width={800}
            footer={null}
        >
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <Form.Item
                        name="contractCode"
                        rules={[
                            { required: true, message: 'Vui lòng nhập mã hợp đồng' },
                        ]}
                        style={{ flex: '1' }}
                    >
                        <Input
                            placeholder="Nhập mã hợp đồng"
                            style={{ width: '100%' }}
                        />
                    </Form.Item>
                    <div style={{ display: 'flex', gap: '8px', flex: '2' }}>
                        <Form.Item
                            name="startDate"
                            rules={[
                                { required: true, message: 'Vui lòng chọn ngày bắt đầu' },
                                { validator: validateStartDate }
                            ]}
                            style={{ flex: '1' }}
                        >
                            <DatePicker
                                placeholder="Ngày bắt đầu"
                                style={{ width: '100%' }}
                                format="YYYY-MM-DD"
                            />
                        </Form.Item>
                        <Form.Item
                            name="endDate"
                            rules={[
                                { required: true, message: 'Vui lòng chọn ngày kết thúc' },
                                { validator: validateEndDate }
                            ]}
                            style={{ flex: '1' }}
                        >
                            <DatePicker
                                placeholder="Ngày kết thúc"
                                style={{ width: '100%' }}
                                format="YYYY-MM-DD"
                            />
                        </Form.Item>
                    </div>
                </div>
                <Table
                    columns={columns}
                    dataSource={data}
                    rowKey="mealCateID"
                    pagination={false}
                    loading={isLoading}
                    bordered
                />
                <div className="flex gap-6 justify-end" style={{ marginTop: 16 }}>
                    <Button onClick={handleModalCancel}>Hủy</Button>
                    <Button htmlType="submit" type="primary">
                        Tạo
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};

export default EatModal;
