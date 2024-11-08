"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Select, Form, Modal } from 'antd';
import { EyeOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';

interface FoodItem {

}

const Menu = () => {
    const [data, setData] = useState({} as any)
    const [isLoading, setLoading] = useState(true)
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
    })
    const fetchData = async () => {
        try {
            const response = await axiosInstance.get('/Menu/GetListCustomerByHeadChef', {
                params: params,
            });
            setData(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };
    useEffect(() => {
        setLoading(true);
        fetchData();
        setLoading(false)
    }, [params])

    const columns = [
        { title: 'STT', dataIndex: 'index', key: 'index' },
        { title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
        { title: 'Người đại diện', dataIndex: 'representFullName', key: 'representFullName' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        {
            title: 'Action',
            key: 'action',
            render: (text: any, record: any) => {
                const router = useRouter();
                return (
                    <Space size="middle" >
                        <Button
                            icon={<EyeOutlined />}
                            onClick={() => {
                                router.push(`/management_headchef/menu/${record.customerId}`)
                            }}
                        >
                        </Button>
                        <Button
                            icon={<PlusOutlined />}
                            onClick={() => {
                                router.push(`/management_headchef/menu/${record.customerId}`)
                            }}
                            type="primary"
                        >
                        </Button>
                        <Button
                            icon={<EditOutlined />}
                            onClick={() => {
                                router.push(`/management_headchef/menu/${record.customerId}`)
                            }}
                        />
                    </Space >
                )
            }
        },

    ];

    return (
        <div className="p-4">
            <h1 className='mb-4 uppercase font-semibold'>Quản lý khách hàng</h1>
            <div className="flex justify-between mb-4">
                <Input.Search
                    placeholder="Tìm kiếm người dùng"
                    enterButton
                    onChange={(value) => {
                        setParams(pre => ({
                            ...pre,
                            TextSearch: value.target.value
                        }))
                    }}
                    style={{ width: 300 }}
                />
            </div>
            <Table<FoodItem>
                columns={columns}
                loading={isLoading}
                dataSource={data?.customers?.map((item: any, index: number) => {
                    return {
                        ...item,
                        index: (index + 1) + (params.CurrentPage - 1) * 10
                    }
                })}
                rowKey="id"
                pagination={false}
                size="small"
            />
            <Pagination
                current={params.CurrentPage}
                pageSize={params.PageSize}
                total={data?.Total}
                onChange={(page) => setParams(pre => ({
                    ...pre,
                    CurrentPage: page,
                }))}
                style={{ marginTop: '16px' }}
            />
        </div>
    );
}

export default Menu;