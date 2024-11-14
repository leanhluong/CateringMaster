'use client';

import React from "react";
import { Table } from "antd";
import { useFetch } from "@/api/useFetch";
import { PUBLIC_ENDPOINTS } from "@/api/constants";

interface MealType {
  MealTypeID: number;
  Name: string;
  Description: string;
  Note: string;
  TimeBegin: string;
  TimeEnd: string;
}

const columns = [
  {
    title: "Meal Type ID",
    dataIndex: "mealTypeID",
    key: "mealTypeID",
  },
  {
    title: "Name",
    dataIndex: "name",
    key: "name",
  },
  {
    title: "Description",
    dataIndex: "description",
    key: "description",
  },
  {
    title: "Note",
    dataIndex: "note",
    key: "note",
  },
  {
    title: "Time Begin",
    dataIndex: "timeBegin",
    key: "timeBegin",
  },
  {
    title: "Time End",
    dataIndex: "timeEnd",
    key: "timeEnd",
  },
];

const CustomerHome: React.FC = () => {
  const { data,  } = useFetch<MealType[]>(PUBLIC_ENDPOINTS.LIST_MEALTYPE, {}, {isPublic: false});

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl mb-4 text-center font-semibold text-primary">Meal Schedule</h1>
      <Table
        dataSource={data?.object}
        columns={columns}
        rowKey="MealTypeID"
        pagination={false}
        bordered
      />
      
    </div>
  );
};

export default CustomerHome;
