"use client";
import React, { useEffect, useState } from "react";
import { Table, Input, Pagination, Select } from "antd";
import axiosInstance from '@/api/axiosInstance';
import dayjs from "dayjs";
import ContactModal from "./components/ContactModal";

const ContactManagement = () => {
  const [isLoading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false);
  const [data, setData] = useState({} as any);
  const [idContact, setIdContact] = useState();
  const [params, setParams] = useState({
    TextSearch: "",
    PageSize: 10,
    CurrentPage: 1,
    // status: Number,
  })

  const getListGuest = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('GuestContact/ListGuest', {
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
    getListGuest();
  }, [params, modalVisible])

  const columns = [
    {
      title: "STT",
      dataIndex: "index",
      key: "index",
    },
    {
      title: "Tên khách hàng",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
    },
    {
      title: "Tiêu đề",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      width: 150,
      key: "status",
      render: (status: number, record: any) => {
        let text = "";
        let styleClass = "";

        if (status === 1) {
          text = "Chưa liên hệ";
          styleClass = "bg-blue-100 text-blue-700 border-blue-500";
        } else if (status === 2) {
          text = "Đã liên hệ";
          styleClass = "bg-green-100 text-green-700 border-green-500";
        } else if (status === 3) {
          text = "Liên hệ lại";
          styleClass = "bg-red-100 text-red-700 border-red-500";
        }

        return (
          <button
            onClick={() => {
              setIdContact(record.guestContactID);
              setModalVisible(record);
            }}
            className={`px-2 py-1 text-sm font-medium rounded border ${styleClass}`}
          >
            {text}
          </button>
        );
      },
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      key: "note",
      width: 300,
    },
  ];

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <Input.Search
          placeholder="Tìm kiếm liên hệ"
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
            <Select.Option value={1} key={1}>Chưa liên hệ</Select.Option>
            <Select.Option value={2} key={2}>Đã liên hệ</Select.Option>
            <Select.Option value={3} key={3}>Liên hệ lại</Select.Option>
          </Select>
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
        <ContactModal handleModalCancel={() => {
          setModalVisible(false)
        }}
          id={idContact}
          open={modalVisible}
        />
      }
    </div>
  );
};

export default ContactManagement;
