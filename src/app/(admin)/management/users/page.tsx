"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Popconfirm, message, Form } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import UserModal from './components/UserModal';
import axiosInstance from '@/api/axiosInstance';

interface UserItem {
    roleNames: Role[];
}
interface Role {
    // roleID: number;
    // roleName: string;
    // description: string;
    // isDelete: boolean;
    // lastUpdate: string;
    // type: number;
    // roleType: string | null;
}

const Users = () => {
    const [data, setData] = useState({} as any)
    const [isLoading, setLoading] = useState(true)
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [params, setParams] = useState({
        TextSearch: "",
        RoleName: "",
        PageSize: 10,
        CurrentPage: 1,
    })
    const fetchData = async () => {
        try {
            const response = await axiosInstance.get('/User/ListUser', {
                params: params,
            });
            setData(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const deleteUser = async (id: any) => {
        try {
            const response = await axiosInstance.delete('/User/DeleteUser', {
                params: {
                    UserID: id,
                },
            });
            if (response?.data.statusCode === 200) {
                message.success("Xóa khách hàng thành công")
                fetchData();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    useEffect(() => {
        setLoading(true);
        fetchData();
        setLoading(false)
    }, [params])

    const columns = [
        { title: 'STT', dataIndex: 'index', key: 'index' },
        { title: 'Họ và tên', dataIndex: 'fullName', key: 'fullName' },
        { title: 'Giới tính', dataIndex: 'sex', key: 'sex' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Phone', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        // {
        //     title: 'RoleName',
        //     key: 'roleName',
        //     render: (_: any, record: any) => (
        //         <span>
        //             {record.roleNames.length > 0 ? record.roleNames[0].roleName : 0}
        //         </span>
        //     ),
        // },
        // {
        //     title: 'Description',
        //     key: 'description',
        //     render: (_: any, record: any) => (
        //         <span>
        //             {record.roleNames.length > 0 ? record.roleNames[0].description : 'No description available'}
        //         </span>
        //     ),
        // },
        // {
        //     title: 'Status',
        //     dataIndex: 'isActive',
        //     key: 'isActive',
        //     // render: (status: string | string[]) => {
        //     //     const statuses = Array.isArray(status) ? status : [status]; // Kiểm tra nếu `status` là mảng, nếu không, chuyển thành mảng
        //     //     return (
        //     //         <span>
        //     //             {statuses.map((sta) => {
        //     //                 let color = sta === 'Active' ? 'green' : 'geekblue';
        //     //                 if (sta === 'Suspended') {
        //     //                     color = 'volcano';
        //     //                 }
        //     //                 return (
        //     //                     <Tag color={color} key={sta}>
        //     //                         {sta.toUpperCase()}
        //     //                     </Tag>
        //     //                 );
        //     //             })}
        //     //         </span>
        //     //     );
        //     // },
        // },
        {
            title: 'Action',
            key: 'action',
            render: (text: any, record: any) => (
                <Space size="middle">
                    <Button icon={<EditOutlined />}
                    // onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Xóa khách hàng"
                        description="Bạn có chắc chắn muốn xóa khách hàng này"
                        onConfirm={() => {
                            deleteUser(record.userID);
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
        <div className="p-4">
            <h1 className='mb-4 uppercase font-semibold'>Quản lý người dùng</h1>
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

            <Table<UserItem>
                columns={columns}
                loading={isLoading}
                dataSource={data?.User?.map((item: any, index: number) => {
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
            {/* <UserModal isModalVisible={isModalVisible} handleModalOk={handleModalOk} handleModalCancel={handleModalCancel} form={form} /> */}
        </div>
    );
};

export default Users;
