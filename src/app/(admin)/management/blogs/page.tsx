"use client";
import React, { useEffect, useState } from "react";
import { Table, Input, Button, Space, Pagination, Select, Switch } from "antd";
import { EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import BlogModal from "./components/BlogModal";
import axiosInstance from '@/api/axiosInstance';
import dayjs from "dayjs";
import ModalChangeStatus from "./components/SwitchModal";
import ViewBlogModal from "./components/ViewBlogModal";

const BlogManagement = () => {
    const [isLoading, setLoading] = useState(true)
    const [modalVisible, setModalVisible] = useState(false);
    const [modal, setModal] = useState(false);
    const [idBlogEdit, setIdBlogEdit] = useState();
    const [data, setData] = useState({} as any);
    const [openModalChangeStatus, setOpenModalChangeStatus] = useState(false)
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
        IsPublic: undefined,
    })

    console.log(openModalChangeStatus);


    const getListPostForManage = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/Post/GetListPostForManage', {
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
        getListPostForManage();
    }, [params, modalVisible, modal])

    const columns = [
        {
            title: "STT",
            dataIndex: "index",
            key: "index"
        },
        {
            title: "Tiêu đề",
            dataIndex: "title",
            key: "title",
            render: (text: string, record: any) => {
                const maxWords = 10;
                const truncatedText = text.split(" ").length > maxWords
                    ? text.split(" ").slice(0, maxWords).join(" ") + "..."
                    : text;

                return (
                    <div className="flex items-center gap-2">
                        <img
                            src={record.coverImageUrl}
                            alt={text}
                            className="w-10 h-10 object-cover rounded-md"
                        />
                        <span
                            className="truncate overflow-hidden whitespace-nowrap"
                            title={text}
                        >
                            {truncatedText}
                        </span>
                    </div>
                );
            },
        },
        {
            title: "Ngày công bố",
            dataIndex: "publishDate",
            key: "publishDate",
            render: (value: any) => (
                <div>{dayjs(value).format("YYYY/MM/DD")}</div>
            ),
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
            dataIndex: "createdBy",
            key: "createdBy",

        },
        // {
        //     title: "Trạng thái",
        //     dataIndex: "isPublic",
        //     key: "isPublic",
        //     render: (isPublic: boolean) => (
        //         <span
        //             className={`px-2 py-1 text-sm font-medium rounded border ${isPublic
        //                 ? "bg-green-100 text-green-700 border-green-500"
        //                 : "bg-red-100 text-red-700 border-red-500"
        //                 }`}
        //         >
        //             {isPublic ? "Đã bật" : "Đã tắt"}
        //         </span>
        //     ),
        // },
        {
            title: "Hành động",
            key: "action",
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button
                        icon={<EyeOutlined />}
                        onClick={() => {
                            setIdBlogEdit(record.postID);
                            setModal(record.postID);
                        }} />
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => {
                            setIdBlogEdit(record.postID);
                            setModalVisible(record);
                        }} />
                    <Switch
                        checked={record.isPublic}
                        onChange={() => setOpenModalChangeStatus(record)}
                    />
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
                    <Select
                        placeholder="Lọc theo trạng thái"
                        allowClear
                        onChange={(value) => {
                            setParams(pre => ({ ...pre, IsPublic: value }));
                        }}
                        style={{ width: 200 }}
                    >
                        <Select.Option value={true} key={1}>Đã bật</Select.Option>
                        <Select.Option value={false} key={2}>Đã tắt</Select.Option>
                    </Select>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => {
                            setModalVisible(true);
                        }}>
                        Tạo bài viết
                    </Button>
                </div>
            </div>

            <Table
                columns={columns}
                loading={isLoading}
                dataSource={data?.PostList?.map((item: any, index: number) => {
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
                <BlogModal handleModalCancel={() => {
                    setIdBlogEdit(undefined)
                    setModalVisible(false)
                }}
                    id={idBlogEdit}
                    open={modalVisible}
                />
            }
            {
                modal &&
                <ViewBlogModal handleModalCancel={() => {
                    setIdBlogEdit(undefined)
                    setModal(false)
                }}
                    id={idBlogEdit}
                    open={modal}
                />
            }
            {
                !!openModalChangeStatus && (
                    <ModalChangeStatus
                        open={openModalChangeStatus}
                        onCancel={() => setOpenModalChangeStatus(false)}
                        onOk={getListPostForManage}
                    />
                )
            }
        </div>
    );
};

export default BlogManagement;
