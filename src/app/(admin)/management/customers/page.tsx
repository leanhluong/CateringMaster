"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Popconfirm, message, Select, Modal } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import CustomerModal from './components/CustomerModal';
import axiosInstance from '@/api/axiosInstance';

const { Option } = Select;

interface ListHeadChef {
    userID: string,
    fullName: string,
}

const Customers = () => {
    const [data, setData] = useState({} as any)
    const [idCustomerEdit, setIdCustomerEdit] = useState();
    const [isLoading, setLoading] = useState(true)
    const [isModalVisible, setModalVisible] = useState(false);
    const [headChefs, setListHeadChefs] = useState<ListHeadChef[]>([])
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
        HeadChef: "",
    })

    const [isConfirmModalVisible, setConfirmModalVisible] = useState(false);
    const [selectedHeadChef, setSelectedHeadChef] = useState<{ record: ListHeadChef; value: string } | null>(null);

    const handleHeadChefChange = (record: ListHeadChef, value: string) => {
        setSelectedHeadChef({ record, value });
        setConfirmModalVisible(true);
    };

    const confirmHeadChefChange = async () => {
        if (selectedHeadChef) {
            await assignHeadChef(selectedHeadChef.record, selectedHeadChef.value);
            setConfirmModalVisible(false);
            setSelectedHeadChef(null);
        }
    };

    const cancelHeadChefChange = () => {
        setConfirmModalVisible(false);
        setSelectedHeadChef(null);
    };

    const getListCustomer = async () => {
        try {
            const response = await axiosInstance.get('/Customer/ListCustomer', {
                params: params,
            });
            setData(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };
    const deleteCustomer = async (id: any) => {
        try {
            const response = await axiosInstance.delete('/Customer/DeleteCustomer', {
                params: {
                    CustomerId: id,
                },
            });
            if (response?.data.statusCode === 200) {
                message.success("Xóa khách hàng thành công")
                getListCustomer();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    const getListHeadChef = async () => {
        try {
            setLoading(true)
            const res = await axiosInstance.get<any, any>("User/GetListHeadChef", {})
            if (!!res?.isError) return
            setListHeadChefs(res?.data?.object)
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        getListHeadChef()
    }, [])

    const assignHeadChef = async (record: any, headChefID: string) => {
        try {
            setLoading(true);
            const res = await axiosInstance.put<any, any>(`Customer/AssignHeadChef`,
                {
                    customerID: record.customerId,
                    headChefID,
                },
            );
            if (!!res?.isError) return
            getListCustomer();
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        getListCustomer();
        setLoading(false)
    }, [params, isModalVisible])

    const columns = [
        { title: 'STT', dataIndex: 'index', key: 'index' },
        { title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName', width: 400 },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Người đại diện', dataIndex: 'representFullName', key: 'representFullName' },
        { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        {
            title: 'Bếp trưởng',
            dataIndex: 'headChefFullName',
            key: 'headChefFullName',
            width: 200,
            render: (_: any, record: any) => (
                <Select
                    value={record?.headChefFullName}
                    onChange={(value) => handleHeadChefChange(record, value)}
                    style={{ width: '100%' }}
                    placeholder="Vui lòng chọn bếp trưởng"
                >
                    {headChefs.map((hed, idx) => (
                        <Option key={idx} value={hed.userID}>
                            {hed.fullName}
                        </Option>
                    ))}
                </Select>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            render: (text: any, record: any) => (
                <Space size="middle">
                    <Button icon={<EditOutlined />} onClick={() => {
                        setIdCustomerEdit(record.customerId);
                        setModalVisible(true);
                    }} />
                    <Popconfirm
                        title="Xóa khách hàng"
                        description="Bạn có chắc chắn muốn xóa khách hàng này"
                        onConfirm={() => {
                            deleteCustomer(record.customerId);
                        }}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="p-4 mt-4">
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
                <div className='flex gap-6'>
                    <Select
                        placeholder="Lọc theo bếp trưởng"
                        allowClear
                        onChange={(value) => {
                            setParams(pre => ({ ...pre, HeadChef: value }));
                        }}
                        style={{ width: 200 }}
                    >
                        {headChefs.map((hed, idx) => (
                            <Select.Option key={idx} value={hed.userID}>
                                {hed.fullName}
                            </Select.Option>
                        ))}
                    </Select>
                    <Button type='primary' icon={<PlusOutlined />} onClick={() => {
                        setModalVisible(true);
                    }}>
                        Thêm khách hàng
                    </Button>
                </div>
            </div>
            <Table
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
            {
                isModalVisible &&
                <CustomerModal handleModalCancel={() => {
                    setIdCustomerEdit(undefined)
                    setModalVisible(false)
                }} id={idCustomerEdit} />
            }
            <Modal
                title="Xác nhận thay đổi bếp trưởng"
                open={isConfirmModalVisible}
                onOk={confirmHeadChefChange}
                onCancel={cancelHeadChefChange}
                okText="Đồng ý"
                cancelText="Hủy"
            >
                <p>Bạn có chắc chắn muốn thay đổi bếp trưởng này không?</p>
            </Modal>
        </div>
    );
};

export default Customers;
