import React from "react";
import { Table } from "antd";

interface MealType {
  MealTypeID: number;
  Name: string;
  Description: string;
  Note: string;
  TimeBegin: string;
  TimeEnd: string;
}

const data: MealType[] = [
  {
    MealTypeID: 1,
    Name: "Suất ăn sáng",
    Description: "",
    Note: "- Cơm và canh ăn không hạn",
    TimeBegin: "7h30",
    TimeEnd: "8h30",
  },
  {
    MealTypeID: 2,
    Name: "Suất ăn trưa (chính)",
    Description: "Chuẩn bị 1 thực đơn cơm gà",
    Note: "- Cơm và canh ăn không hạn",
    TimeBegin: "11h30",
    TimeEnd: "12h30",
  },
  {
    MealTypeID: 3,
    Name: "Suất ăn phụ ca chiều",
    Description: "Chuẩn bị 2 loại thực đơn, CN",
    Note: "- Cơm và canh ăn không hạn",
    TimeBegin: "17h30",
    TimeEnd: "18h00",
  },
  {
    MealTypeID: 4,
    Name: "Suất ăn chính ca đêm",
    Description: "Chuẩn bị 2 loại thực đơn, CN",
    Note: "",
    TimeBegin: "23h00",
    TimeEnd: "00h30",
  },
  {
    MealTypeID: 5,
    Name: "Suất ăn phụ ca đêm",
    Description: "",
    Note: "",
    TimeBegin: "4h00",
    TimeEnd: "5h00",
  },
];

const columns = [
  {
    title: "Meal Type ID",
    dataIndex: "MealTypeID",
    key: "MealTypeID",
  },
  {
    title: "Name",
    dataIndex: "Name",
    key: "Name",
  },
  {
    title: "Description",
    dataIndex: "Description",
    key: "Description",
  },
  {
    title: "Note",
    dataIndex: "Note",
    key: "Note",
  },
  {
    title: "Time Begin",
    dataIndex: "TimeBegin",
    key: "TimeBegin",
  },
  {
    title: "Time End",
    dataIndex: "TimeEnd",
    key: "TimeEnd",
  },
];

const CustomerHome: React.FC = () => {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl mb-4 text-center font-semibold text-primary">Meal Schedule</h1>
      <Table
        dataSource={data}
        columns={columns}
        rowKey="MealTypeID"
        pagination={false}
        bordered
      />
      
    </div>
  );
};

export default CustomerHome;
