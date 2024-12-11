"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Select, Form, Modal, Tag, Tooltip } from 'antd';
import { EyeOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';
import ContractMealModal from './components/AddContractMeal';

const Menu = () => {
    const [data, setData] = useState({} as any)
    const [idCustomerEdit, setIdCustomerEdit] = useState();
    const [idContractMeal, setIdContractMeal] = useState();
    const [modal, setModal] = useState(false);
    const [isLoading, setLoading] = useState(true)
    const router = useRouter();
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

    const startOfWeek = dayjs().startOf('week').format('DD/MM');
    const endOfWeek = dayjs().endOf('week').format('DD/MM/YYYY');

    const columns = [
        { title: 'STT', dataIndex: 'index', key: 'index' },
        { title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
        // { title: 'Người đại diện', dataIndex: 'representFullName', key: 'representFullName' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        {
            title: `Thực đơn tuần (${startOfWeek} - ${endOfWeek})`,
            dataIndex: 'weeklyMenuStatus',
            key: 'weeklyMenuStatus',
            render: (status: number) => {
                let color = '';
                let text = '';
                switch (status) {
                    case -1:
                        color = 'red';
                        text = 'Chưa tạo menu';
                        break;
                    case 1:
                        color = 'blue';
                        text = 'Chờ xác nhận';
                        break;
                    case 2:
                        color = 'green';
                        text = 'Đã xác nhận';
                        break;
                    case 3:
                        color = 'red';
                        text = 'Đã từ chối';
                        break;
                    default:
                        color = 'gray';
                        text = 'Không xác định';
                }
                return <Tag color={color}>{text}</Tag>;
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (text: any, record: any) => {
                let buttonText = '';
                switch (record.weeklyMenuStatus) {
                    case -1:
                        buttonText = 'Tạo thực đơn';
                        break;
                    case 1:
                        buttonText = 'Sửa thực đơn';
                        break;
                    case 2:
                        buttonText = 'Xem thực đơn';
                        break;
                    case 3:
                        buttonText = 'Sửa thực đơn';
                        break;
                    default:
                        buttonText = 'Không xác định';
                }
                return (
                    <Space size="middle">
                        <Button
                            icon={record.weeklyMenuStatus === -1 ? <PlusOutlined /> : record.weeklyMenuStatus === 2 ? <EyeOutlined /> : <EditOutlined />}
                            onClick={() => {
                                router.push(`/management_headchef/menu/${record.customerID}`);
                            }}
                            type="primary"
                        >
                            {buttonText}
                        </Button>
                        <Tooltip title='Thêm ca ăn mới'>
                            <Button
                                icon={<PlusOutlined />}
                                onClick={() => {
                                    setIdContractMeal(record.eatId);
                                    // setIdCustomerEdit(record.customerId);
                                    setModal(true);
                                }}
                            />
                        </Tooltip>
                    </Space>
                );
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
            {modal && (
                <ContractMealModal
                    handleModalCancel={() => {
                        setModal(false);
                    }}
                    open={modal}
                    // idCustomerEdit={idCustomerEdit}
                    id={idContractMeal}
                    onFinish={() => {
                        fetchData();
                    }}
                />
            )}
        </div>
    );
}

export default Menu;