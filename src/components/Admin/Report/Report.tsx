"use client"; // Thêm dòng này ở đầu file

import fetcher from "@/api/fetcher";
import { DatePicker, Image, Pagination, Select, Space, Table, TableProps, Tooltip } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";

interface RecordType {
  id: string;
  count: number;
  customerCode: string;
  companyName: string;
  mealName: string;
  price: number;
  estimatedQuantity: number;
  actualQuantity: number;
  totalPrice: number;
  orderDate: string;
  deliveryNote: string;
}

const Report = () => {
  const [data, setListData] = useState<any>([]);
  const { RangePicker } = DatePicker;
  const [listCustomers, setListCustomers] = useState<any>([]);
  const [params, setParams] = useState({
    CustomerID: '',
    PageSize: 10,
    CurrentPage: 1,
    StartDate: '',
    EndDate: '',
  });

  const GetList = async () => {
    try {
      const response = await fetcher(`/api/Common/GetReport?StartDate=${params.StartDate}&EndDate=${params.EndDate}
        &CurrentPage=${params.CurrentPage}&PageSize=${params.PageSize}&CustomerID=${params.CustomerID}`, { method: 'GET' });
      const result = await response.json();
      if (result.isOk) {
        setListData(result?.object?.Data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchListCustomer = async () => {
    try {
      const response = await fetcher(`/api/Customer/ListCustomer?IsActive=true&CurrentPage=1&PageSize=10000`, {
        method: 'GET',
      });
      const result = await response.json();
      if (result.status === 0) {
        setListCustomers(result?.object?.customers);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  useEffect(() => {
    GetList(),
      fetchListCustomer()
  }, [params])

  const fixedColumns: TableProps<RecordType>["columns"] = [
    {
      title: "Mã khách hàng",
      dataIndex: "customerCode",
      width: 135,
      onCell: (record) => ({
        rowSpan: data.find((item: RecordType) => item.customerCode === record.customerCode).id === record.id ? record.count : 0,
      }),
    },
    {
      title: "Tên khách hàng",
      dataIndex: "companyName",
      width: 420,
      onCell: (record) => ({
        rowSpan: data.find((item: RecordType) => item.customerCode === record.customerCode).id === record.id ? record.count : 0,
      }),
    },
    {
      title: "Suất ăn - Giá",
      dataIndex: "mealName",
      width: 200,
      render: (mealName, record: RecordType) => (
        <>{mealName} {record?.price ? `- ${record?.price}` : ``}</>
      ),
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
    {
      title: "Số lượng ước tính",
      dataIndex: "estimatedQuantity",
      // width: 100,
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
    {
      title: "Số lượng thức tế",
      dataIndex: "actualQuantity",
      // width: 100,
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalPrice",
      render: (totalPrice) => (
        <>{totalPrice?.toLocaleString()}VNĐ</>
      ),
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
  ];

  const cusColumns: TableProps<RecordType>["columns"] = [
    {
      title: "Ngày giao hàng",
      dataIndex: "orderDate",
      render: (orderDate) => (dayjs(orderDate).format('DD/MM/YYYY')),
      onCell: (record) => ({
        rowSpan: data.find((item: RecordType) => item.orderDate === record.orderDate).id === record.id ? record.count : 0,
      }),
    },
    {
      title: "Suất ăn - Giá",
      dataIndex: "mealName",
      render: (mealName, record: RecordType) => (
        <>{mealName} {record?.price ? `- ${record?.price?.toLocaleString()}VNĐ` : ``}</>
      ),
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
    {
      title: "Số lượng ước tính",
      dataIndex: "estimatedQuantity",
      // width: 100,
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
    {
      title: "Số lượng thức tế",
      dataIndex: "actualQuantity",
      // width: 100,
      onCell: () => ({
        style: { padding: "8px" },
      })
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalPrice",
      render: (totalPrice, record) => {
        return <Space size='large'>
          <>{totalPrice?.toLocaleString()}VNĐ</>
          <Tooltip title='Phiếu giao hàng'>
            <Image
              src={record.deliveryNote}
              alt={''}
              width={30}
              height={30}
              style={{ objectFit: 'cover', borderRadius: '4px' }} />
          </Tooltip>

        </Space>
      },
      onCell: () => ({
        style: { padding: "0px 13px" },
      })
    },
  ];

  return (
    <>
      <div className='z-0 flex min-h-screen flex-col p-4'>
        <h1 className='my-5 text-center text-2xl font-semibold text-primary'>Báo cáo</h1>
        <div className='mb-2 flex flex-col gap-4 border-b-2 pb-4'>
          <div className='flex items-center justify-between gap-4 pr-20'>
            <div style={{ width: 600 }}>
              <Select
                showSearch
                allowClear
                placeholder='Lọc Theo Công ty'
                className='w-full'
                options={listCustomers.map((listCustomers: any) => ({
                  label: listCustomers.companyName,
                  value: listCustomers.customerId,
                }))}
                onChange={(value) => setParams({ ...params, CustomerID: value ? value : '' })}
              />
            </div>

            <RangePicker
              onChange={(dates) => {
                setParams((prev) => ({
                  ...prev,
                  StartDate: dates && dates[0] ? dayjs(dates[0]).format('YYYY-MM-DD') : '',
                  EndDate: dates && dates[1] ? dayjs(dates[1]).format('YYYY-MM-DD') : '',
                }));
              }}
              value={[
                params.StartDate ? dayjs(params.StartDate) : null,
                params.EndDate ? dayjs(params.EndDate) : null,
              ]}
              format='DD/MM/YYYY'
            />

          </div>
        </div>
        <div className="flex flex-col ">
          <div className="text-red-500 flex justify-end">Hãy chọn khoảng thời gian để xem báo cáo tổng hợp</div>
          <div className="text-red-500 flex justify-end">Nếu muốn xem báo cáo theo từng khách hàng, hãy chọn 1 khách hàng</div>
        </div>
        <Table
          bordered
          virtual
          columns={params.CustomerID ? cusColumns.map((item: any, index: number) => {
            return {
              ...item,
              index: index + 1,
            };
          }) : fixedColumns.map((item: any, index: number) => {
            return {
              ...item,
              index: index + 1,
            };
          })}
          rowKey="id"
          dataSource={data}
          pagination={false}
        />
        <div className='flex flex-grow justify-center'>
          <Pagination
            current={params.CurrentPage}
            pageSize={params.PageSize}
            total={data?.object?.Total}
            pageSizeOptions={['10', '15', '20']}
            showSizeChanger
            onChange={(page, pageSize) =>
              setParams((prev) => ({
                ...prev,
                CurrentPage: page,
                PageSize: pageSize,
              }))
            }
            style={{ marginTop: '16px', alignSelf: 'center' }}
          />

        </div>
      </div>
    </>
  );
};

export default Report;
