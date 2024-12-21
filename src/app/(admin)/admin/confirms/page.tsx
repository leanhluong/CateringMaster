"use client";
import React, { useState, useEffect } from 'react';
import { Table, Form, Space, Button, Pagination, DatePicker } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axiosInstance from '@/api/axiosInstance';

interface IngredientItem {
    key: number;
    name: string;
    quantity: number;
    unit: string;
    price: number;
    total: number;
    supplier: string[];
    status: number;
    dateReceived: string;
}
const ConfirmIngredient = () => {
    const [data, setData] = useState<IngredientItem[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [date, setDate] = useState(dayjs());
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 5,
        CurrentPage: 1,
    })
    const [loading, setLoading] = useState<boolean>(false)

    const getAllIngredientList = async () => {
        try {
            setLoading(true)
            const res = await axiosInstance.get<any, any>("/Ingredient/GetAllIngredientList", {
                params: {
                    PageSize: params.PageSize,
                    CurrentPage: params.CurrentPage,
                    RequireDate: date
                }
            })
            if (!!res?.isError) return
            setData(res?.data?.object?.Ingredients)
            setTotal(res?.data?.object?.Total)
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        getAllIngredientList()
    }, [params, date]);

    const columns = [
        {
            title: 'STT',
            dataIndex: 'index',
            key: 'index',
            width: 50,
            render: (_: any, record: IngredientItem, index: number) => (
                <div className="text-center">{params?.PageSize * (params?.CurrentPage - 1) + index + 1}</div>
            ),
        },
        {
            title: 'Tên nguyên liệu',
            dataIndex: 'ingredientName',
            key: 'ingredientName',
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
            dataIndex: 'supplierName',
            key: 'supplierName',
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: number) => {
                if (status === 1) {
                    return 'Đã hoàn thành';
                } else if (status === 2) {
                    return 'Chờ xác nhận';
                }
            },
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
                />
                <Pagination
                    current={params.CurrentPage}
                    pageSize={params.PageSize}
                    total={total}
                    onChange={(page) => setParams(pre => ({
                        ...pre,
                        CurrentPage: page,
                    }))}
                    style={{ marginTop: '16px' }}
                />
            </div>
        </Form>
    );
};

export default ConfirmIngredient;
