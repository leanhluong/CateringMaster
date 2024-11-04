"use client";
import React, { useEffect, useState } from 'react';
import { Table, Input, Button, Space, Pagination, Popconfirm, message } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import CustomerModal from './components/CustomerModal';
import axiosInstance from '@/api/axiosInstance';

interface CustomerItem {

}

const Customers = () => {
    const [data, setData] = useState({} as any)
    const [idCustomerEdit, setIdCustomerEdit] = useState();
    const [isLoading, setLoading] = useState(true)
    const [isModalVisible, setModalVisible] = useState(false);
    const [params, setParams] = useState({
        TextSearch: "",
        PageSize: 10,
        CurrentPage: 1,
    })

    const fetchData = async () => {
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
    }, [params, isModalVisible])

    const columns = [
        { title: 'STT', dataIndex: 'index', key: 'index' },
        { title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Người đại diện', dataIndex: 'representFullName', key: 'representFullName' },
        { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
        { title: 'Bếp trưởng', dataIndex: 'headChefFullName', key: 'headChefFullName' },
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
                <div className='flex gap-6'>
                    <Button type='primary' icon={<PlusOutlined />} onClick={() => {
                        setModalVisible(true);
                    }}>
                        Thêm khách hàng
                    </Button>

                </div>
            </div>
            <Table<CustomerItem>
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
        </div>
    );
};

export default Customers;
// "use client";
// import React, { useEffect, useState } from 'react';
// import { Table, Input, Button, Space, Pagination, Select, Form, Tag, notification, Popconfirm, message } from 'antd';
// import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
// import CustomerModal from './components/CustomerModal';
// import axiosInstance from '@/api/axiosInstance';

// interface CustomerItem {
//     index: number;
//     companyName: string;
//     email: string;
//     representFullName: string;
//     phoneNumber: string;
//     headChefFullName: string;
//     children?: CustomerItem[];
// }

// const Customers = () => {
//     const [data, setData] = useState({} as any);
//     const [idCustomerEdit, setIdCustomerEdit] = useState();
//     const [isLoading, setLoading] = useState(true);
//     const [isModalVisible, setModalVisible] = useState(false);
//     const [params, setParams] = useState({
//         TextSearch: "",
//         PageSize: 10,
//         CurrentPage: 1,
//     });

//     const fetchData = async () => {
//         try {
//             const response = await axiosInstance.get('/Customer/ListCustomer', {
//                 params: params,
//             });
//             const customersData = response.data.object.customers.map((item: any, index: number) => ({
//                 ...item,
//                 index: (index + 1) + (params.CurrentPage - 1) * 10,
//                 children: item?.subCustomers || [] // Nested data (children) if available
//             }));
//             setData({ ...response.data.object, customers: customersData });
//         } catch (error) {
//             console.error('Error fetching data:', error);
//         }
//     };

//     const deleteCustomer = async (id: any) => {
//         try {
//             const response = await axiosInstance.delete('/Customer/DeleteCustomer', {
//                 params: {
//                     CustomerId: id,
//                 },
//             });
//             if (response?.data.statusCode === 200) {
//                 message.success("Xóa khách hàng thành công");
//                 fetchData();
//             }
//         } catch (error) {
//             console.error('Error deleting customer:', error);
//         }
//     };

//     useEffect(() => {
//         setLoading(true);
//         fetchData();
//         setLoading(false);
//     }, [params, isModalVisible]);

//     const columns = [
//         { title: 'STT', dataIndex: 'index', key: 'index' },
//         { title: 'Tên công ty', dataIndex: 'companyName', key: 'companyName' },
//         { title: 'Email', dataIndex: 'email', key: 'email' },
//         { title: 'Người đại diện', dataIndex: 'representFullName', key: 'representFullName' },
//         { title: 'Số điện thoại', dataIndex: 'phoneNumber', key: 'phoneNumber' },
//         { title: 'Bếp trưởng', dataIndex: 'headChefFullName', key: 'headChefFullName' },
//         {
//             title: 'Action',
//             key: 'action',
//             render: (text: any, record: any) => (
//                 <Space size="middle">
//                     <Button icon={<EditOutlined />} onClick={() => {
//                         setIdCustomerEdit(record.customerId);
//                         setModalVisible(true);
//                     }} />
//                     <Popconfirm
//                         title="Xóa khách hàng"
//                         description="Bạn có chắc chắn muốn xóa khách hàng này"
//                         onConfirm={() => deleteCustomer(record.customerId)}
//                         okText="Yes"
//                         cancelText="No"
//                     >
//                         <Button icon={<DeleteOutlined />} danger />
//                     </Popconfirm>
//                 </Space>
//             ),
//         },
//     ];

//     return (
//         <div className="p-4 mt-4">
//             <h1 className='mb-4 uppercase font-semibold'>Quản lý khách hàng</h1>
//             <div className="flex justify-between mb-4">
//                 <Input.Search
//                     placeholder="Tìm kiếm người dùng"
//                     enterButton
//                     onChange={(value) => {
//                         setParams(pre => ({
//                             ...pre,
//                             TextSearch: value.target.value
//                         }));
//                     }}
//                     style={{ width: 300 }}
//                 />
//                 <div className='flex gap-6'>
//                     <Button type='primary' icon={<PlusOutlined />} onClick={() => {
//                         setModalVisible(true);
//                     }}>
//                         Thêm người dùng
//                     </Button>
//                 </div>
//             </div>
//             <Table<CustomerItem>
//                 columns={columns}
//                 loading={isLoading}
//                 dataSource={data?.customers}
//                 rowKey="id"
//                 pagination={false}
//                 size="small"
//             />
//             <Pagination
//                 current={params.CurrentPage}
//                 pageSize={params.PageSize}
//                 total={data?.Total}
//                 onChange={(page) => setParams(pre => ({
//                     ...pre,
//                     CurrentPage: page,
//                 }))}
//                 style={{ marginTop: '16px' }}
//             />
//             {
//                 isModalVisible &&
//                 <CustomerModal handleModalCancel={() => {
//                     setIdCustomerEdit(undefined);
//                     setModalVisible(false);
//                 }} id={idCustomerEdit} />
//             }
//         </div>
//     );
// };

// export default Customers;
