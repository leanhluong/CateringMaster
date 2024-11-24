"use client";
import React, { useEffect, useState } from "react";
import { Table, Input, Button, Space, Pagination, Select, Modal, Switch, Popconfirm, message } from "antd";
import { EyeOutlined, PlusOutlined } from "@ant-design/icons";
import axiosInstance from '@/api/axiosInstance';
import dayjs from "dayjs";
import FeedbackModal from "./components/FeedbackCusModal";

const FeedbackManagement = () => {
    const [isLoading, setLoading] = useState(true)
    const [modalVisible, setModalVisible] = useState(false);
    const [data, setData] = useState({} as any);
    const [isView, setIsView] = useState(false);
    const [idFeedback, setIdFeedback] = useState();
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
    })

    const getListFeedbackForCustomer = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('FeedBack/ListFeedbackForCus', {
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
        getListFeedbackForCustomer();
    }, [params, modalVisible])

    const columns = [
        {
            title: "STT",
            dataIndex: "index",
            key: "index",
        },
        {
            title: "Tiêu đề",
            dataIndex: "title",
            key: "title",
        },
        {
            title: "Nội dung",
            dataIndex: "content",
            key: "content",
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
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            render: (status: number) => {
                let text = "";
                let styleClass = "";

                if (status === 1) {
                    text = "Đang xử lí";
                    styleClass = "bg-yellow-100 text-blue-700 border-blue-500";
                } else if (status === 2) {
                    text = "Đã xử lý";
                    styleClass = "bg-green-100 text-green-700 border-green-500";
                } else if (status === 3) {
                    text = "Từ chối";
                    styleClass = "bg-red-100 text-red-700 border-red-500";
                }
                return (
                    <span
                        className={`px-2 py-1 text-sm font-medium rounded border ${styleClass}`}
                    >
                        {text}
                    </span>
                );
            },
        },
        {
            title: "Hành động",
            key: "action",
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button
                        icon={<EyeOutlined />}
                        onClick={() => {
                            setIdFeedback(record.feedbackID);
                            setModalVisible(record);
                            setIsView(true)
                        }} />
                </Space>
            ),
        },
    ];

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <Input.Search
                    placeholder="Tìm kiếm phản hồi"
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
                            setParams(pre => ({ ...pre, status: value }));
                        }}
                        style={{ width: 200 }}
                    >
                        <Select.Option value={1} key={1}>Đang xử lí</Select.Option>
                        <Select.Option value={2} key={2}>Đã xử lý</Select.Option>
                        <Select.Option value={3} key={3}>Từ chối</Select.Option>
                    </Select>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                            setModalVisible(true);
                            setIsView(false)
                        }}>
                        Tạo phản hồi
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
                <FeedbackModal handleModalCancel={() => {
                    setModalVisible(false)
                }}
                    id={idFeedback}
                    open={modalVisible}
                    isView={isView}
                />
            }
        </div>
    );
};

export default FeedbackManagement;
