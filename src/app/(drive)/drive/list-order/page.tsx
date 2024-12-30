
import ListOrderForDrive from '@/components/Drive/ListOrder/ListOrderForDrive'
import React from 'react'

const page = () => {
  return (
    <ListOrderForDrive/>
  )
}
// 'use client';
// import React, { useEffect, useState } from 'react';
// import { Table, Button, Space, Tag, Pagination, DatePicker, Card, Tooltip } from 'antd';
// import { CUSTOMER_ENDPOINTS } from '@/api/constants';
// import fetcher from '@/api/fetcher';
// import axiosInstance from '@/api/axiosInstance';
// import dayjs from 'dayjs';
// import 'dayjs/locale/vi';
// import '@/styles/globals.css';
// import OrderDetailsModal from '@/app/(customer)/customer/order/components/OrderDetailsModal';
// import { ListKey } from '@/components/Customer/ListOrder';
// dayjs.locale('vi');

// const page = () => {
//   const [hoveredRow, setHoveredRow] = useState<string | null>(null);
//   const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
//   const [orderID, setOrderDetail] = useState<string>();
//   const [data, setData] = useState<any>();
//   const [loading, setLoading] = useState(false);
//   const [orderStatus, setStatus] = useState<ListKey[]>([]);
//   const [listCustomers, setListCustomers] = useState<any>([]);
//   const [params, setParams] = useState({
//     CustomerID: '',
//     HeadChefID: '',
//     DriverID: '',
//     TextSearch: '',
//     PageSize: 10,
//     CurrentPage: 1,
//     StartDate: '',
//     EndDate: '',
//     status: '0',
//   });
// >>>>>>> Stashed changes

//   const getSystemKey = async () => {
//     try {
//       const res = await axiosInstance.get<any, any>('Common/GetSystemKey', {
//         params: {
//           key: 'ORDER_STATUS',
//         },
//       });
//       if (!!res?.isError) return;
//       setStatus(res?.data?.object);
//     } finally {
//       setLoading(false);
//     }
//   };
//   const { RangePicker } = DatePicker;
//   const fetchData = async () => {
//     setLoading(true);
//     try {
//       const response = await fetcher(
//         `${CUSTOMER_ENDPOINTS.LIST_ORDER_FOR_DRIVER}?CustomerID=${params.CustomerID}
//                 &PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}
//                 &StartDate=${params.StartDate}&EndDate=${params.EndDate}&status=${params.status}`,
//         { method: 'GET' },
//         false,
//       );
//       const result = await response.json();
//       setData(result);
//     } catch (error) {
//       console.error('Error', error);
//     } finally {
//       setLoading(false);
//     }
//   };
//   const statusChange = async (orderID: string) => {
//     try {
//       const response = await fetcher(
//         `/api/Order/ConfirmDelivered?orderID=${orderID}`,
//         {
//           method: 'POST',
//         },
//         false,
//       );
//       if (response.ok) {
//         const result = await response.json();
//         fetchData();
//       } else {
//       }
//     } catch (error) { }
//   };

//   const fetchListCustomer = async () => {
// 		try {
// 			const response = await fetcher(`/api/Customer/ListCustomer?IsActive=true&CurrentPage=1&PageSize=30`, {
// 				method: 'GET',
// 			});
// 			const result = await response.json();
// 			if (result.status === 0) {
// 				setListCustomers(result?.object?.customers);
// 			}
// 		} catch (error) {
// 			console.error('Error fetching customers:', error);
// 		}
// 	};

//   useEffect(() => {
//     getSystemKey();
//     fetchListCustomer();
//     fetchData();
//   }, [params]);

//   const handleShowDetails = (order: any) => {
//     setOrderDetail(order.orderID);
//     setIsDetailModalOpen(true);
//   };
//   const resetFilters = () => {
// 		setParams({
// 			...params,
// 			CustomerID: '',
// 			HeadChefID: '',
// 			DriverID: '',
// 			TextSearch: '',
// 			PageSize: 5,
// 			CurrentPage: 1,
// 			StartDate: '',
// 			EndDate: '',
// 			status: '0',
// 		});
// 	};
//   const columns = [
//     { title: 'STT', dataIndex: 'index', key: 'index' },
//     {
//       title: 'Mã đơn hàng',
//       dataIndex: 'orderCode',
//       key: 'orderCode',
//       render: (orderCode: string) => {
//         return <span>{orderCode}</span>;
//       },
//     },
//     {
//       title: (
//         <span>
//           Tên khách hàng
//           <br />
//           <span style={{ color: '#888' }}>Địa chỉ</span>
//         </span>
//       ),
//       dataIndex: 'companyName',
//       key: 'companyName',
//       render: (companyName: string, record: any) => {
//         const maxLength = 50;
//         return <span>
//           <span>{companyName.length > maxLength ? `${companyName.slice(0, maxLength)}...` : companyName}</span>
//           <br></br>
//           <span style={{ color: '#888' }}>{record?.address?.length > maxLength ? `${record?.address.slice(0, maxLength)}...` : record?.address}</span>
//         </span>
//       },
//     },
//     {
//       title: (
//         <span>
//           Ngày giao
//           <br />
//           <span style={{ color: '#888' }}>Ca ăn</span>
//         </span>
//       ),

//       dataIndex: 'orderDate',
//       key: 'orderDate',
//       render: (orderDate: string, record: any) => {
//         const maxLength = 30;
//         const formattedDate = dayjs(orderDate).format('DD/MM/YYYY');
//         return <span>
//           <span>{formattedDate}</span>
//           <br></br>
//           <span style={{ color: '#888' }}>
//             {record?.timeOrder ? dayjs(record?.timeOrder, "HH:mm:ss").format('HH[h]mm') :
//               `${dayjs(record?.timeBegin, "HH:mm:ss").format('HH[h]mm')}-${dayjs(record?.timeEnd, "HH:mm:ss").format('HH[h]mm')}`}
//           </span>
//         </span>
//       },
//     },
//     {
//       title: 'Đầu bếp',
//       dataIndex: 'hcName',
//       key: 'hcName',
//       render: (hcName: string, record: any) => {
//         const maxLength = 13;
//         return <span>
//           <span>{hcName?.length > maxLength ? `${hcName.slice(0, maxLength)}...` : hcName}</span>
//           <br></br>
//           <span style={{ color: '#888' }}>{record?.hcPhone}</span>
//         </span>
//       },
//     },
//     {
//       title: 'Số lượng suất ăn',
//       dataIndex: 'orderDetail',
//       key: 'orderDetail',
//       render: (orderDetail: any[]) =>
//         orderDetail?.map((item, idx) => (
//           <div key={idx}>
//             <span>{item?.mealName ? item?.mealName : 'Suất ăn'} {item.price?.toLocaleString()}VNĐ</span>
//             <br></br>
//             <span>Số lượng: {item.estimatedQuantity} suất</span>
//             <br></br>
//             <span>Số lượng thực tế: {item.actualQuantity ? `${item.actualQuantity} suất` : ''}</span>
//             {orderDetail?.length > 1 && idx !== orderDetail?.length - 1 && (
//               <hr className='mr-4 mt-2 border-t border-gray-300' />
//             )}
//           </div>
//         )),
//     },
//     {
//       title: 'Trạng Thái',
//       dataIndex: 'status',
//       key: 'status',
//       render: (status: number, record: any) => {
//         const statusDescription = orderStatus.find((k) => k.codeValue === status)?.description || 'Không xác định';
//         const color = orderStatus.find((k) => k.codeValue === status)?.color || 'gray'
//         return <td>
//           <Tag color={color}>{statusDescription}</Tag>
//           <div className="float-action__wrapper">
//             <div className='float-action__button'>
//               <Button color='default'
//                 onClick={() => handleShowDetails(record)}
//               >
//                 Detail
//               </Button>
//             </div>
//             {record.status === 5 && (
//               <div className='float-action__button'>
//                 <Button color='default' onClick={() => statusChange(record.orderID)}>
//                   Đang giao
//                 </Button>
//               </div>
//             )}
//             {record.status === 6 && (
//               <div className='float-action__button'>
//                 <Button color='default' onClick={() => statusChange(record.orderID)}>
//                   Đã giao
//                 </Button>
//               </div>
//             )}
//           </div>
//         </td >;
//       },
//     },
//   ];

//   return (
//     <div className='rounded-lg bg-white p-4 shadow-lg'>
//       <h2 className='my-5 text-center text-2xl font-semibold text-primary'>Danh sách đơn hàng</h2>
//       {/* <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-3'>
// 					<Card className='shadow-lg'>
// 						<div className='flex items-center gap-4'>
// 							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100'>
// 								<i className='text-2xl text-yellow-500'>&#x1F6CD;</i>
// 							</div>
// 							<div>
// 								<p className='text-xl font-semibold'>{data?.object?.Total}</p>
// 								<p className='text-gray-500'>Orders</p>
// 							</div>
// 						</div>
// 					</Card>
// 					<Card className='shadow-lg'>
// 						<div className='flex items-center gap-4'>
// 							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100'>
// 								<i className='text-2xl text-blue-500'>&#x1F4E6;</i>
// 							</div>
// 							<div>
// 								<p className='text-xl font-semibold'>56</p>
// 								<p className='text-gray-500'>Total Pending</p>
// 							</div>
// 						</div>
// 					</Card>
// 					<Card className='shadow-lg'>
// 						<div className='flex items-center gap-4'>
// 							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100'>
// 								<i className='text-2xl text-green-500'>&#x1F69A;</i>
// 							</div>
// 							<div>
// 								<p className='text-xl font-semibold'>26</p>
// 								<p className='text-gray-500'>Total Dispatch</p>
// 							</div>
// 						</div>
// 					</Card>
// 				</div> */}
//       <div className='mb-6 flex flex-col gap-4 border-b-2 pb-4'>
//         <div className='flex items-center justify-between gap-4 pr-20'>
//           <Space>
//             {[
//               { label: 'Tất cả', value: '0' },
//               { label: 'Chờ xác nhận', value: '1' },
//               { label: 'Đã xác nhận', value: '3' },
//               { label: 'Đang chuẩn bị', value: '4' },
//               { label: 'Chờ giao', value: '5' },
//               { label: 'Đang giao', value: '6' },
//               { label: 'Đã giao', value: '7' },
//               { label: 'Đã nhận hàng', value: '8' },
//             ].map((status) => (
//               <Button
//                 key={status.value}
//                 type={params.status === status.value ? 'primary' : 'default'}
//                 onClick={() =>
//                   setParams((prev) => ({
//                     ...prev,
//                     status: status.value,
//                   }))
//                 }
//               >
//                 {status.label}
//               </Button>
//             ))}
//           </Space>
//           <RangePicker
//             onChange={(dates) => {
//               if (dates) {
//                 const [start, end] = dates;
//                 setParams((prev) => ({
//                   ...prev,
//                   StartDate: start ? dayjs(start).format('YYYY-MM-DD') : '',
//                   EndDate: end ? dayjs(end).format('YYYY-MM-DD') : '',
//                 }));
//               } else {
//                 setParams((prev) => ({
//                   ...prev,
//                   StartDate: '',
//                   EndDate: '',
//                 }));
//               }
//             }}
//             value={[params.StartDate ? dayjs(params.StartDate) : null, params.EndDate ? dayjs(params.EndDate) : null]}
//             format='DD/MM/YYYY'
//             className='w-72'
//           />
//         </div>
//       </div>
//       <Table
//         columns={columns}
//         dataSource={data?.object?.Order?.map((item: any, index: number) => ({
//           ...item,
//           index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
//         }))}
//         loading={loading}
//         rowKey={(record) => record.orderID}
//         pagination={false}
//         bordered
//         size='middle'
//         className='rounded-lg shadow-sm'
//         onRow={(record) => ({
//           onMouseEnter: () => setHoveredRow(record.orderID),
//           onMouseLeave: () => setHoveredRow(null),
//         })}
//       />
//       <Pagination
//         current={params.CurrentPage}
//         pageSize={params.PageSize}
//         total={data?.object?.Total}
//         pageSizeOptions={['10', '15', '20']}
//         showSizeChanger
//         onChange={(page, pageSize) =>
//           setParams((prev) => ({
//             ...prev,
//             CurrentPage: page,
//             PageSize: pageSize,
//           }))
//         }
//         style={{ marginTop: '16px' }}
//       />
//       <OrderDetailsModal
//         isVisible={isDetailModalOpen}
//         onClose={() => setIsDetailModalOpen(false)}
//         orderID={orderID}
//       />
//     </div>
//   );
// };
// export default page;
