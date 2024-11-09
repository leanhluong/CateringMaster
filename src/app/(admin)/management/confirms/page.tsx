"use client";
import React, { useState, useEffect } from 'react';
import { Table, Form, Select, Space, Button, Pagination } from 'antd';
import dayjs from 'dayjs';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

const ingredientList = [
    { index: 1, name: 'Phở Bò', quantity: 10, price: 50000, unit: 'kg', total: 50000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 2, name: 'Bánh Mì', quantity: 20, price: 30000, unit: 'kg', total: 600000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 3, name: 'Gỏi Cuốn', quantity: 15, price: 20000, unit: 'kg', total: 300000, supplier: "Nhà cung cấp A", status: 'Hết hàng' },
    { index: 4, name: 'Cơm Tấm', quantity: 5, price: 45000, unit: 'kg', total: 225000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 5, name: 'Mì Quảng', quantity: 7, price: 55000, unit: 'kg', total: 385000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 6, name: 'Phở Bò', quantity: 10, price: 50000, unit: 'kg', total: 500000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 7, name: 'Bánh Mì', quantity: 20, price: 30000, unit: 'kg', total: 600000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 8, name: 'Gỏi Cuốn', quantity: 15, price: 20000, unit: 'kg', total: 300000, supplier: "Nhà cung cấp A", status: 'Hết hàng' },
    { index: 9, name: 'Cơm Tấm', quantity: 5, price: 45000, unit: 'kg', total: 225000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 10, name: 'Mì Quảng', quantity: 7, price: 55000, unit: 'kg', total: 385000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 11, name: 'Phở Bò', quantity: 10, price: 50000, unit: 'kg', total: 500000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 12, name: 'Bánh Mì', quantity: 20, price: 30000, unit: 'kg', total: 600000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
    { index: 13, name: 'Gỏi Cuốn', quantity: 15, price: 20000, unit: 'kg', total: 300000, supplier: "Nhà cung cấp A", status: 'Hết hàng' },
    { index: 14, name: 'Cơm Tấm', quantity: 5, price: 45000, unit: 'kg', total: 225000, supplier: "Nhà cung cấp A", status: 'Còn hàng' },
];

interface IngredientItem {
    key: number;
    name: string;
    quantity: number;
    unit: string;
    price: number;
    total: number;
    supplier: string[];
    status: string;
    dateReceived: string;
}
const ConfirmIngredient = () => {
    const [data, setData] = useState<IngredientItem[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    useEffect(() => {
        const updatedData = ingredientList.map(item => ({
            key: item.index,
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            price: item.price,
            total: item.total,
            status: item.status,
            supplier: [item.supplier],
            dateReceived: '',
        }));
        setData(updatedData);
    }, []);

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
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
        },
        {
            title: 'Đơn vị',
            dataIndex: 'unit',
            key: 'unit',
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'total',
            key: 'total',
        },
        {
            title: 'Nhà cung cấp',
            dataIndex: 'supplier',
            key: 'supplier',
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
        },
        {
            title: 'Action',
            key: 'action',
            render: (text: any, record: any) => (
                <Space size="middle">
                    <Button icon={<CheckCircleOutlined style={{ color: '#52c41a', fontSize: '24px' }} />} />
                    <Button icon={<CloseCircleOutlined style={{ color: '#f5222d', fontSize: '24px' }} />} />
                </Space>
            ),
        },
    ];

    return (
        <Form layout="vertical">
            <div className="p-4 mt-4">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="mb-4 uppercase font-semibold">Xác nhận nguyên liệu</h1>
                </div>
                <Table
                    columns={columns}
                    dataSource={data.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
                    pagination={false}
                    rowKey="key"
                    size="small"
                />
                <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={data.length}
                    onChange={(page) => setCurrentPage(page)}
                    style={{ marginTop: '16px' }}
                />
            </div>
        </Form>
    );
};

export default ConfirmIngredient;
