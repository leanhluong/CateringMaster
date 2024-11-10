"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Form, DatePicker, message, Select, Spin, Modal, Space } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axiosInstance from '@/api/axiosInstance';

const { Option } = Select;

interface IngredientItem {
    key?: number;
    ingredientName?: string;
    quantity?: number | null;
    unit?: string;
    ingredientID?: string;
}

const initialDataTable = [
    { key: 1, ingredientID: '', quantity: null, unit: '' },
    { key: 2, ingredientID: '', quantity: null, unit: '' },
    { key: 3, ingredientID: '', quantity: null, unit: '' },
    { key: 4, ingredientID: '', quantity: null, unit: '' },
    { key: 5, ingredientID: '', quantity: null, unit: '' },
]

const Ingredient = () => {
    const [dataTable, setDataTable] = useState<IngredientItem[]>(initialDataTable);
    const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
    const [date, setDate] = useState(dayjs());
    const [loading, setLoading] = useState<boolean>(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm()

    const fetchDataForDate = (selectedDate: any) => {
        const formattedDate = selectedDate.format('YYYY-MM-DD');
        console.log("Fetching data for:", formattedDate);
    };

    useEffect(() => {
        fetchDataForDate(date);
    }, [date]);

    const handleChangeDataTable = (key?: number, field?: string, value?: any) => {
        const copyDataTable = [...dataTable];
        const data = copyDataTable.find((i: any) => i.key === key);
        const index = copyDataTable.findIndex((i: any) => i.key === key);
        if (field === "ingredientID") {
            const ingredient = ingredients.find((i: any) => i.ingredientID === value);
            copyDataTable.splice(index, 1, {
                ...data,
                [`${field}`]: value,
                unit: ingredient?.unit,
                ingredientName: ingredient?.ingredientName,
            });
        } else {
            copyDataTable.splice(index, 1, {
                ...data,
                [`${field}`]: value,
            });
        }
        setDataTable(copyDataTable);
    };

    const getListIngredient = async () => {
        try {
            setLoading(true);
            const res = await axiosInstance.get<any, any>("/Ingredient/GetIngredients", {
                params: { Name: "" },
            });
            if (!!res?.isError) return;
            setIngredients(res.data?.object);
        } finally {
            setLoading(false);
        }
    };

    const createListIngredient = async () => {
        try {
            setLoading(true);
            const res = await axiosInstance.post<any, any>("/Ingredient/CreateListIngredient", {
                requireDate: date,
                ingredientList: dataTable.map(data => {
                    if (!!data.ingredientName && !!data.quantity && !!data.unit && data.ingredientID) {
                        return {
                            ingredientName: data.ingredientName,
                            quantity: data.quantity,
                            unit: data.unit,
                            ingredientID: data.ingredientID,
                        }
                    }
                }),
            });
            if (!!res?.isError) return;
            message.success("Tạo danh sách nguyên liệu thành công!");
            // setDataTable(initialDataTable)
            setDataTable(dataTable.map(item => ({ ...item, quantity: null })));
        } finally {
            setLoading(false);
        }
    };

    const addIngredient = async () => {
        try {
            setLoading(true);
            const values = await form.validateFields()
            const res = await axiosInstance.post<any, any>("/Ingredient/AddIngredient", values);
            if (!res?.isError) {
                message.success("Thêm nguyên liệu mới thành công!");
                form.resetFields();
                getListIngredient();
                setIsModalVisible(false);
            } else {
                message.error("Thêm nguyên liệu thất bại!");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getListIngredient();
    }, []);

    const addRow = () => {
        const newRow = { key: dataTable.length + 1, ingredientID: '', quantity: null, unit: '' };
        setDataTable([...dataTable, newRow]);
    };
    const deleteRow = (key?: number) => {
        const newData = dataTable.filter(item => item.key !== key);
        setDataTable(newData);
    };

    const columns = [
        {
            title: 'STT',
            dataIndex: 'key',
            key: 'key',
        },
        {
            title: 'Tên nguyên liệu',
            dataIndex: 'ingredientID',
            key: 'ingredientID',
            render: (_: any, record: IngredientItem) => (
                <Select
                    value={record?.ingredientID}
                    onChange={(value) => {
                        const ingredient = ingredients.find((i: any) => i.ingredientID === value);
                        handleChangeDataTable(record?.key, "ingredientID", value);
                    }}
                    style={{ width: '100%' }}
                    placeholder="Chọn hoặc nhập nguyên liệu"
                    showSearch
                    filterOption={(input, option) =>
                        typeof option?.children === 'string'
                            ? (option.children as string).toLowerCase().includes(input.toLowerCase())
                            : false
                    }
                >
                    {ingredients.map((i, idx) => (
                        <Option key={idx} value={i?.ingredientID}>
                            {i?.ingredientName}
                        </Option>
                    ))}
                </Select>
            ),
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (_: any, record: IngredientItem) => (
                <Input
                    onChange={(e) => handleChangeDataTable(record?.key, 'quantity', +e.target.value)}
                />
            ),
        },
        {
            title: 'Đơn vị',
            dataIndex: 'unit',
            key: 'unit',
            render: (_: any, record: IngredientItem) => (
                <Input
                    value={record.unit}
                    disabled={true}
                />
            ),
        },
    ];

    return (
        <Spin spinning={loading}>
            <Form layout="vertical">
                <div className="p-4 mt-4">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-lg font-semibold">Thực đơn cho ngày</h1>
                        <div className="flex items-center space-x-2">
                            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                                Thêm nguyên liệu
                            </Button>
                            <DatePicker
                                value={date}
                                onChange={(newDate) => setDate(newDate)}
                                className="w-48"
                            />
                        </div>
                    </div>

                    <Table
                        columns={columns}
                        dataSource={dataTable}
                        pagination={false}
                        rowKey="key"
                        size="small"
                        footer={() => (
                            <div className="flex items-center justify-between space-x-2">
                                <Button
                                    type="dashed"
                                    onClick={addRow}
                                    icon={<PlusOutlined />}
                                    size="small"
                                    className="w-28"
                                />
                                <Button
                                    onClick={() => deleteRow(dataTable[dataTable.length - 1].key)}
                                    icon={<DeleteOutlined />}
                                    size="small"
                                    className="w-28"
                                />
                            </div>
                        )}
                    />
                    <div className="flex justify-end mt-4">
                        <Button
                            type="primary"
                            className="w-32"
                            onClick={createListIngredient}
                        >
                            Gửi
                        </Button>
                    </div>
                </div>
            </Form>

            <Modal
                title="Thêm nguyên liệu mới"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={
                    <Space>
                        <Button onClick={() => setIsModalVisible(false)}>
                            Hủy
                        </Button>
                        <Button
                            type="primary"
                            form="addIngredientForm"
                            onClick={() => addIngredient()}
                        >
                            Thêm
                        </Button>
                    </Space>
                }
            >
                <Form layout="vertical" form={form}>
                    <div className="flex space-x-4">
                        <Form.Item
                            label="Tên nguyên liệu"
                            className="flex-1"
                            name="ingredientName"
                            rules={[
                                { required: true, message: "Thông tin không được để trống" }
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            label="Đơn vị"
                            className="flex-1"
                            name="unit"
                            rules={[
                                { required: true, message: "Thông tin không được để trống" }
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </div>
                </Form>
            </Modal>

        </Spin>
    );
};

export default Ingredient;
