"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Popconfirm, message, Select, Modal } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import CustomerModal from './components/CustomerModal';
import axiosInstance from '@/api/axiosInstance';
import EatModal from './components/EatModal';

const { Option } = Select;

interface ListHeadChef {
    userID: string,
    fullName: string,
}

interface ListKey {
    codeValue: string,
    description: string,
}

const Customers = () => {
    const [data, setData] = useState({} as any)
    const [idCustomerEdit, setIdCustomerEdit] = useState();
    const [idEat, setIEat] = useState();
    const [isLoading, setLoading] = useState(true)
    const [openModalChangeStatus, setOpenModalChangeStatus] = useState(false)
    const [modal, setModal] = useState(false)
    const [isModalVisible, setModalVisible] = useState(false);
    const [headChefs, setListHeadChefs] = useState<ListHeadChef[]>([])
    const [key, setKey] = useState<ListKey[]>([])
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

    const getSystemKey = async () => {
        try {
            const res = await axiosInstance.get<any, any>("Common/GetSystemKey", {
                params: {
                    key: "CONTRACT_STATUS",
                },
            })
            if (!!res?.isError) return
            setKey(res?.data?.object)
        } finally {
            setLoading(false)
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
        getSystemKey()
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
        { title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
        // { title: 'Email', dataIndex: 'email', key: 'email' },
        // { title: 'Người đại diện', dataIndex: 'representFullName', key: 'representFullName' },
        // { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        {
            title: 'Bếp trưởng',
            dataIndex: 'headChefFullName',
            key: 'headChefFullName',
            render: (_: any, record: any) => (
                <Select
                    value={record?.headChefFullName}
                    onChange={(value) => handleHeadChefChange(record, value)}
                    style={{ width: '90%' }} // Đảm bảo Select chiếm toàn bộ chiều rộng cột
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
            title: "Trạng thái",
            dataIndex: "contractStatus",
            key: "contractStatus",
            width: 150,
            render: (status: string) => {
                const statusDescription = key.find(k => k.codeValue === status)?.description || "Không xác định";
                return (
                    <span
                        style={{
                            display: 'inline-block',
                            padding: '4px 8px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            backgroundColor: '#fafafa',
                        }}
                    >
                        {statusDescription}
                    </span>
                );
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (text: any, record: any) => {
                return (
                    <Space size="middle" >
                        <Button icon={<EditOutlined />} onClick={() => {
                            setIdCustomerEdit(record.customerId);
                            setModalVisible(true);
                        }} />
                        <Button icon={<PlusOutlined />} onClick={() => {
                            setIEat(record.eatId);
                            setIdCustomerEdit(record.customerId);
                            setModal(true);
                        }} />
                        <Button
                            icon={<EditOutlined />}
                            onClick={() => {
                                setIEat(record.eatId);
                                setIdCustomerEdit(record.customerId);
                                setModal(record)
                            }} />
                        {/* {
                            record.isActive ? (
                                <Button
                                    type="primary"
                                    danger
                                    onClick={() => setOpenModalChangeStatus(record)}
                                >
                                    Kết thúc hợp đồng
                                </Button>
                            ) : (
                                <Button
                                    type="primary"
                                    onClick={() => setOpenModalChangeStatus(record)}
                                >
                                    Tiếp tục hợp đồng
                                </Button>
                            )
                        } */}
                    </Space >
                )
            }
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
            {
                modal && idCustomerEdit &&
                <EatModal handleModalCancel={() => {
                    setModal(false)
                }}
                    open={modal}
                    idCustomerEdit={idCustomerEdit}
                    id={idEat}
                    onFinish={() => {
                        getListCustomer();
                    }}
                />
            }
        </div>
    );
};

export default Customers;
