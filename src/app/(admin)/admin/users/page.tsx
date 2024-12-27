"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Popconfirm, Select, Switch, Modal } from 'antd';
import axiosInstance from '@/api/axiosInstance';
import ModalChangeStatus from './components/SwitchModal';

const { Option } = Select;

interface RoleItem {
    roleID: string,
    roleName: string,
}

const Users = () => {
    const [data, setData] = useState({} as any)
    const [isLoading, setLoading] = useState(true)
    const [openModalChangeStatus, setOpenModalChangeStatus] = useState(false)
    const [roles, setRoles] = useState<RoleItem[]>([])
    const [params, setParams] = useState({
        TextSearch: "",
        RoleName: "",
        PageSize: 10,
        CurrentPage: 1,
        isActive: undefined,
    })

    const [isConfirmModalVisible, setConfirmModalVisible] = useState(false);
    const [selectedRole, setSelectedRole] = useState<{ record: RoleItem; value: string } | null>(null);

    const handleRoleChange = (record: RoleItem, value: string) => {
        setSelectedRole({ record, value });
        setConfirmModalVisible(true);
    };

    const confirmRoleChange = async () => {
        if (selectedRole) {
            await updateRole(selectedRole.record, selectedRole.value);
            setConfirmModalVisible(false);
            setSelectedRole(null);
        }
    };

    const cancelRoleChange = () => {
        setConfirmModalVisible(false);
        setSelectedRole(null);
    };

    const getListUser = async () => {
        try {
            const response = await axiosInstance.get('/User/ListUser', {
                params: params,
            });
            setData(response.data.object);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const updateRole = async (record: any, roleID: string) => {
        try {
            setLoading(true);
            const res = await axiosInstance.put<any, any>(`User/UpdateRole`,
                {
                    roleID
                },
                {
                    params: {
                        UserID: record.userID,
                    },
                }
            );
            if (!!res?.isError) return
            getListUser();
        } finally {
            setLoading(false);
        }
    };

    const getListRole = async () => {
        try {
            setLoading(true)
            const res = await axiosInstance.get<any, any>("Role/GetListRole", {})
            if (!!res?.isError) return
            setRoles(res?.data?.object)
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        getListRole()
    }, [])

    useEffect(() => {
        setLoading(true);
        getListUser();
        setLoading(false)
    }, [params])

    const columns = [
        { title: 'STT', dataIndex: 'index', key: 'index' },
        {
            title: 'Họ và tên',
            dataIndex: 'fullName',
            key: 'fullName',
            render: (text: string, record: any) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                        src={record.avatar || '/default-avatar.png'}
                        alt="avatar"
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                        }}
                    />
                    <span>{text}</span>
                </div>
            ),
        },
        {
            title: 'Giới tính',
            dataIndex: 'sex',
            key: 'sex',
            render: (sex: number) => (sex === 1 ? 'Nam' : sex === 2 ? 'Nữ' : 'Không xác định'),
        },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        {
            title: 'Vai trò',
            dataIndex: 'roleName',
            key: 'roleName',
            render: (_: any, record: RoleItem) => (
                <Select
                    value={record?.roleName}
                    onChange={(value) => handleRoleChange(record, value)}
                    style={{ width: '100%' }}
                >
                    {roles.map((role, idx) => (
                        <Option key={idx} value={role.roleID}>
                            {role.roleName}
                        </Option>
                    ))}
                </Select>
            ),
        },
        // {
        //     title: "Trạng thái",
        //     dataIndex: "isActive",
        //     key: "isActive",
        //     render: (isActive: boolean) => (
        //         <span
        //             className={`px-2 py-1 text-sm font-medium rounded border ${isActive
        //                 ? "bg-green-100 text-green-700 border-green-500"
        //                 : "bg-red-100 text-red-700 border-red-500"
        //                 }`}
        //         >
        //             {isActive ? "Đang hoạt động" : "Đã chặn"}
        //         </span>
        //     ),
        // },
        {
            title: 'Hành động',
            key: 'action',
            render: (text: any, record: any) => (
                <Space size="middle">
                    {record.isActive ? (
                        <Button
                            type="primary"
                            danger
                            onClick={() => setOpenModalChangeStatus(record)}
                        >
                            Vô hiệu hóa
                        </Button>
                    ) : (
                        <Button
                            type="primary"
                            onClick={() => setOpenModalChangeStatus(record)}
                        >
                            Mở tài khoản
                        </Button>
                    )}
                </Space>
            ),
        },

    ];

    return (
        <div className="p-4">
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
                        <Select.Option value={false} key={2}>Đã chặn</Select.Option>
                    </Select>
                    <Select
                        placeholder="Lọc theo vai trò"
                        allowClear
                        onChange={(value) => {
                            setParams(pre => ({ ...pre, RoleName: value }));
                        }}
                        style={{ width: 200 }}
                    >
                        {roles.map((role, idx) => (
                            <Select.Option key={idx} value={role.roleName}>
                                {role.roleName}
                            </Select.Option>
                        ))}
                    </Select>
                </div>
            </div>

            <Table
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
            {
                !!openModalChangeStatus && (
                    <ModalChangeStatus
                        open={openModalChangeStatus}
                        onCancel={() => setOpenModalChangeStatus(false)}
                        onOk={getListUser}
                    />
                )
            }
            <Modal
                title="Xác nhận thay đổi vai trò"
                open={isConfirmModalVisible}
                onOk={confirmRoleChange}
                onCancel={cancelRoleChange}
                okText="Đồng ý"
                cancelText="Hủy"
            >
                <p>Bạn có chắc chắn muốn thay đổi vai trò của người dùng này không?</p>
            </Modal>

        </div>
    );
};

export default Users;
