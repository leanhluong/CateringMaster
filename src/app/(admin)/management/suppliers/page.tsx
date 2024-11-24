"use client";
import React, { useEffect, useState } from "react";
import { Table, Input, Button, Space, Pagination, Select, Modal, Switch, Popconfirm } from "antd";
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import axiosInstance from '@/api/axiosInstance';
import dayjs from "dayjs";
import SupplierModal from "./components/SupplierModal";

const SupplierManagement = () => {
    const [isLoading, setLoading] = useState(true)
    const [modalVisible, setModalVisible] = useState(false);
    const [isView, setIsView] = useState(false);
    const [idSupplierEdit, setIdSupplierEdit] = useState();
    const [data, setData] = useState({} as any);
    const [openModalChangeStatus, setOpenModalChangeStatus] = useState(false)
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
    })

    const getListSupplier = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('Supplier/GetListSupplier', {
                params: params,
            });
            setData(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        getListSupplier();
    }, [params, modalVisible])

    const columns = [
        {
            title: "STT",
            dataIndex: "index",
            key: "index"
        },
        {
            title: "Tên nhà cung cấp",
            dataIndex: "fullname",
            key: "fullname",
        },
        {
            title: "Số điện thoại",
            dataIndex: "phoneNumber",
            key: "phoneNumber",
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
        },
        {
            title: "Địa chỉ",
            dataIndex: "address",
            key: "address",
        },
        {
            title: "Ngày tạo",
            dataIndex: "createdDate",
            key: "createdDate",
            render: (value: any) => (
                <div>{dayjs(value).format("YYYY/MM/DD")}</div>
            ),
        },
        {
            title: "Hành động",
            key: "action",
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => {
                            setIdSupplierEdit(record.supplierID);
                            setModalVisible(record);
                            setIsView(false)
                        }} />
                    <Popconfirm
                        title="Xóa khách hàng"
                        description="Bạn có chắc chắn muốn xóa nhà cung cấp này"
                        onConfirm={() => {
                            // deleteCustomer(record.customerId);
                        }}
                        okText="Có"
                        cancelText="Không"
                    >
                        <Button icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <Input.Search
                    placeholder="Tìm kiếm bài viết"
                    enterButton
                    onChange={(value) => {
                        setParams(pre => ({
                            ...pre,
                            TextSearch: value.target.value
                        }))
                    }}
                    style={{ width: 250 }}
                />
                <div className="flex items-center space-x-4">
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                            setModalVisible(true);
                        }}>
                        Thêm nhà cung cấp
                    </Button>
                </div>
            </div>

            <Table
                columns={columns}
                loading={isLoading}
                dataSource={data?.Supplier?.map((item: any, index: number) => {
                    return {
                        ...item,
                        index: (index + 1) + (params.CurrentPage - 1) * 10
                    }
                })}
                rowKey="id"
                pagination={false}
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
                modalVisible &&
                <SupplierModal handleModalCancel={() => {
                    setIdSupplierEdit(undefined)
                    setModalVisible(false)
                }}
                    id={idSupplierEdit}
                    open={modalVisible}
                    isView={isView}
                />
            }

        </div>
    );
};

export default SupplierManagement;
