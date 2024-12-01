"use client";
import React, { useEffect, useState } from "react";
import { Table, Input, Button, Space, Pagination, Select, Modal, Switch, Popconfirm, message } from "antd";
import { EyeOutlined, PlusOutlined } from "@ant-design/icons";
import axiosInstance from '@/api/axiosInstance';
import dayjs from "dayjs";
import FoodModal from "./components/FoodModal";
import ModalChangeStatus from "./components/SwitchModal";

const FoodManagement = () => {
    const [isLoading, setLoading] = useState(true)
    const [modalVisible, setModalVisible] = useState(false);
    const [openModalChangeStatus, setOpenModalChangeStatus] = useState(false)
    const [isView, setIsView] = useState(false);
    const [data, setData] = useState({} as any);
    const [idFood, setIdFood] = useState();
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
        CategoryID: "",
        IsActive: undefined,
    })

    const getListDish = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('Dish/GetListDish', {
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
        getListDish();
    }, [params, modalVisible])

    const columns = [
        {
            title: "STT",
            dataIndex: "index",
            key: "index",
        },
        {
            title: "Tên món ăn",
            dataIndex: "dishName",
            key: "dishName",
        },
        {
            title: "Nguyên liệu",
            dataIndex: "ingredientName",
            key: "ingredientName",
            width: 200,
            render: (ingredientName: string) => {
                return (
                    <div className="flex flex-wrap gap-2">
                        {ingredientName.split(";").map((ingredient, index) => (
                            <div
                                key={index}
                                className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full shadow-sm"
                            >
                                {ingredient.trim()}
                            </div>
                        ))}
                    </div>
                );
            },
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
            title: "Người tạo",
            dataIndex: "createdBy1",
            key: "createdBy1",

        },
        {
            title: "Trạng thái",
            dataIndex: "isActive",
            key: "isActive",
            width: 200,
            render: (isActive: boolean) => (
                <span
                    className={`px-2 py-1 text-sm font-medium rounded border ${isActive
                        ? "bg-green-100 text-green-700 border-green-500"
                        : "bg-red-100 text-red-700 border-red-500"
                        }`}
                >
                    {isActive ? "Đang hoạt động" : "Tạm ngưng"}
                </span>
            ),
        },
        {
            title: "Hành động",
            key: "action",
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button
                        icon={<EyeOutlined />}
                        onClick={() => {
                            setIdFood(record.foodId);
                            setModalVisible(record);
                            setIsView(true)
                        }}
                    />
                    {record.isActive ? (
                        <Button
                            type="primary"
                            danger
                            onClick={() => setOpenModalChangeStatus(record)}
                        >
                            Tạm ngưng
                        </Button>
                    ) : (
                        <Button
                            type="primary"
                            onClick={() => setOpenModalChangeStatus(record)}
                        >
                            Mở lại
                        </Button>
                    )}
                </Space>

            ),
        },
    ];

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <Input.Search
                    placeholder="Tìm kiếm món ăn"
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
                    <Select
                        placeholder="Lọc theo trạng thái"
                        allowClear
                        onChange={(value) => {
                            setParams(pre => ({ ...pre, isActive: value }));
                        }}
                        style={{ width: 200 }}
                    >
                        <Select.Option value={true} key={1}>Đang hoạt động</Select.Option>
                        <Select.Option value={false} key={2}>Tạm ngưng</Select.Option>
                    </Select>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                            setModalVisible(true);
                            setIsView(false)
                        }}>
                        Tạo món ăn
                    </Button>
                </div>
            </div>

            <Table
                columns={columns}
                loading={isLoading}
                dataSource={data?.Dishs?.map((item: any, index: number) => {
                    return {
                        ...item,
                        index: (index + 1) + (params.CurrentPage - 1) * params.PageSize
                    }
                })}
                rowKey="id"
                pagination={false}
            />
            <Pagination
                current={params.CurrentPage}
                pageSize={params.PageSize}
                total={data?.Total}
                pageSizeOptions={['5', '10', '15', '20']}
                onChange={(page, pageSize) =>
                    setParams((prev) => ({
                        ...prev,
                        CurrentPage: page,
                        PageSize: pageSize,
                    }))
                }
                style={{ marginTop: '16px' }}
            />
            {
                !!openModalChangeStatus && (
                    <ModalChangeStatus
                        open={openModalChangeStatus}
                        onCancel={() => setOpenModalChangeStatus(false)}
                        onOk={getListDish}
                    />
                )
            }
            {
                modalVisible &&
                <FoodModal handleModalCancel={() => {
                    setModalVisible(false)
                }}
                    id={idFood}
                    open={modalVisible}
                    isView={isView}
                />
            }
        </div>
    );
};

export default FoodManagement;
