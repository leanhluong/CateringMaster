"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Form, DatePicker, Space, Select } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;

interface IngredientItem {
    key: number;
    name: string;
    quantity: string;
    unit: string;
}

const Ingredient = () => {
    const [data, setData] = useState<IngredientItem[]>([
        { key: 1, name: '', quantity: '', unit: '' },
        { key: 2, name: '', quantity: '', unit: '' },
        { key: 3, name: '', quantity: '', unit: '' },
        { key: 4, name: '', quantity: '', unit: '' },
        { key: 5, name: '', quantity: '', unit: '' },
    ]);

    const [ingredientOptions, setIngredientOptions] = useState<string[]>(['Trứng gà', 'Trứng vịt', 'Cá basa', 'Cá chép', 'Rau muống']);
    const [date, setDate] = useState(dayjs());
    const [dropdownOpen, setDropdownOpen] = useState<number | null>(null);

    const unitsMap: { [key: string]: string } = {
        'Trứng gà': 'Quả',
        'Trứng vịt': 'Quả',
        'Cá basa': 'Kg',
        'Cá chép': 'Kg',
        'Rau muống': 'Bó',
    };

    const fetchDataForDate = (selectedDate: any) => {
        const formattedDate = selectedDate.format('YYYY-MM-DD');
        console.log("Fetching data for:", formattedDate);
    };

    useEffect(() => {
        fetchDataForDate(date);
    }, [date]);

    const handleInputChange = (key: number, field: string, value: string) => {
        const updatedData = data.map(item =>
            item.key === key ? { ...item, [field]: value } : item
        );
        setData(updatedData);
    };

    const handleIngredientChange = (key: number, value: string) => {
        if (value && !ingredientOptions.includes(value)) {
            setIngredientOptions([...ingredientOptions, value]);
        }

        const unit = unitsMap[value] || '';
        const updatedData = data.map(item =>
            item.key === key ? { ...item, name: value, unit } : item
        );
        setData(updatedData);
        setDropdownOpen(null);
    };

    const addRow = () => {
        const newRow = { key: data.length + 1, name: '', quantity: '', unit: '' };
        setData([...data, newRow]);
    };
    const deleteRow = (key: number) => {
        const newData = data.filter(item => item.key !== key);
        setData(newData);
    };


    const columns = [
        {
            title: 'STT',
            dataIndex: 'key',
            key: 'key',
        },
        {
            title: 'Tên nguyên liệu',
            dataIndex: 'name',
            key: 'name',
            render: (_: any, record: IngredientItem) => (
                <Select
                    mode="tags"
                    value={record.name ? [record.name] : []}
                    open={dropdownOpen === record.key}
                    onDropdownVisibleChange={(open) => setDropdownOpen(open ? record.key : null)}
                    onChange={(value) => handleIngredientChange(record.key, value[value.length - 1])}
                    style={{ width: '100%' }}
                    placeholder="Chọn hoặc nhập nguyên liệu"
                >
                    {ingredientOptions.map((ingredient) => (
                        <Option key={ingredient} value={ingredient}>
                            {ingredient}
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
                    value={record.quantity}
                    onChange={(e) => handleInputChange(record.key, 'quantity', e.target.value)}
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
                    onChange={(e) => handleInputChange(record.key, 'unit', e.target.value)}
                    disabled
                />
            ),
        },
    ];

    return (
        <Form layout="vertical">
            <div className="p-4 mt-4">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-lg font-semibold">Thực đơn cho ngày</h1>
                    <DatePicker
                        value={date}
                        onChange={(newDate) => setDate(newDate)}
                        className="w-48"
                    />
                </div>
                <Table
                    columns={columns}
                    dataSource={data}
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
                            >
                            </Button>
                            <Button
                                onClick={() => deleteRow(data[data.length - 1].key)}  // Delete the last row for simplicity (adjust as needed)
                                icon={<DeleteOutlined />}
                                size="small"
                                className="w-28"
                            >
                            </Button>
                        </div>
                    )}
                />
                <div className="flex justify-end mt-4">
                    <Button type="primary" className="w-32">
                        Gửi
                    </Button>
                </div>
            </div>
        </Form>

    );
};

export default Ingredient;

