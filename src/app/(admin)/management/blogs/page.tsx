"use client";
import React, { useState } from "react";
import { Table, Input, Button, Space, Pagination, Select, Modal, Switch } from "antd";
import { EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import BlogModal from "./components/BlogModal";

interface Post {
    id: number;
    type: string;
    title: string;
    publishedDate: string;
    createdDate: string;
    author: string;
    visible: boolean;
}

const postList: Post[] = [
    {
        id: 1,
        type: "Tin tức",
        title: "Bài viết 1",
        publishedDate: "2024-11-15",
        createdDate: "2024-11-10",
        author: "Nguyễn Văn A",
        visible: true,
    },
    {
        id: 2,
        type: "Công nghệ",
        title: "Bài viết 2",
        publishedDate: "2024-11-12",
        createdDate: "2024-11-09",
        author: "Trần Thị B",
        visible: false,
    },
];

const BlogManagement = () => {
    const [searchText, setSearchText] = useState("");
    const [filterType, setFilterType] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [isModalVisible, setModalVisible] = useState(false);
    const [modalData, setModalData] = useState<Post | null>(null);

    const handleSearch = (value: string) => {
        setSearchText(value);
        setCurrentPage(1);
    };

    const handleFilterChange = (value: string) => {
        setFilterType(value || null);
        setCurrentPage(1);
    };

    const handlePreview = (post: Post) => {
        console.log("Preview post:", post);
    };

    const handleEdit = (post: Post) => {
        setModalData(post);
        setModalVisible(true);
    };


    const handleOpenModal = () => setModalVisible(true);
    const handleCloseModal = () => setModalVisible(false);

    const handleSaveBlog = () => {
        setModalVisible(false);
    };


    const handleVisibilityToggle = (id: number, visible: boolean) => {
        console.log("Toggle visibility for post ID:", id, "to", visible);
    };

    const filteredPosts = postList.filter(
        (post) =>
            post.title.toLowerCase().includes(searchText.toLowerCase()) &&
            (!filterType || post.type === filterType)
    );

    const displayedPosts = filteredPosts.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const columns = [
        {
            title: "STT",
            dataIndex: "id",
            key: "id",
            render: (_: any, __: any, index: number) =>
                (currentPage - 1) * itemsPerPage + index + 1,
        },
        {
            title: "Loại bài viết",
            dataIndex: "type",
            key: "type",
        },
        {
            title: "Tiêu đề",
            dataIndex: "title",
            key: "title",
        },
        {
            title: "Ngày công bố",
            dataIndex: "publishedDate",
            key: "publishedDate",
        },
        {
            title: "Ngày tạo",
            dataIndex: "createdDate",
            key: "createdDate",
        },
        {
            title: "Người tạo",
            dataIndex: "author",
            key: "author",
        },
        {
            title: "Hành động",
            key: "action",
            render: (_: any, record: Post) => (
                <Space size="middle">
                    <Button
                        icon={<EyeOutlined />}
                        onClick={() => handlePreview(record)}
                    />
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    />
                    <Switch
                        checked={record.visible}
                        onChange={(checked) => handleVisibilityToggle(record.id, checked)}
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
                    onSearch={handleSearch}
                    style={{ width: 250 }}
                />
                <div className="flex items-center space-x-4">
                    <Select
                        placeholder="Lọc theo loại bài viết"
                        allowClear
                        onChange={handleFilterChange}
                        style={{ width: 200 }}
                    >
                        <Select.Option value="Tin tức">Tin tức</Select.Option>
                        <Select.Option value="Công nghệ">Công nghệ</Select.Option>
                    </Select>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleOpenModal}
                    >
                        Tạo bài viết
                    </Button>
                </div>
            </div>

            <Table
                columns={columns}
                dataSource={displayedPosts}
                rowKey="id"
                pagination={false}
            />

            <Pagination
                current={currentPage}
                pageSize={itemsPerPage}
                total={filteredPosts.length}
                onChange={(page) => setCurrentPage(page)}
                style={{ marginTop: '16px' }}
            />
            <BlogModal
                visible={isModalVisible}
                onClose={handleCloseModal}
                onSubmit={handleSaveBlog}
            />
        </div>
    );
};

export default BlogManagement;
