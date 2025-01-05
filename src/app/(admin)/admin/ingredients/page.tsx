"use client";
import React, { useState, useEffect } from 'react';
import { Table, Form, DatePicker, Select, Input, Pagination, Spin } from 'antd';
import dayjs from 'dayjs';
import axiosInstance from '@/api/axiosInstance';

const { Option } = Select;

interface IngredientItem {
	dailyIngredientListID: string;
	ingredientName: string;
	quantity: number;
	unit: string;
	price: number;
	total: number;
	supplierID?: string;
	date: string;
}

interface SupplierItem {
	supplierID: string,
	supplierName: string,
	supplierCode: string
}


const Ingredient = () => {
	const [data, setData] = useState<IngredientItem[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [date, setDate] = useState(dayjs());
	const [params, setParams] = useState({
		TextSearch: "",
		PageSize: 10,
		CurrentPage: 1,
	})
	const [loading, setLoading] = useState<boolean>(false)
	const [suppliers, setSuppliers] = useState<SupplierItem[]>([])

	const getListIngredient = async () => {
		try {
			setLoading(true)
			const res = await axiosInstance.get<any, any>("Ingredient/GetAllIngredientListAssign", {
				params: {
					PageSize: params.PageSize,
					CurrentPage: params.CurrentPage,
					CreateDate: date
					// CreateDate: date.add(7, "hour")
				}
			})
			if (!!res?.isError) return
			setData(res?.data?.object?.Ingredients)
			setTotal(res?.data?.object?.Total)

		} finally {
			setLoading(false)
		}
	}

	const getSuppliers = async () => {
		try {
			setLoading(true)
			const res = await axiosInstance.get<any, any>("Supplier/GetListSupplierForAssign", {
				params: {
					TextSearch: ""
				}
			})
			if (!!res?.isError) return
			setSuppliers(res?.data?.object)
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => {
		getListIngredient()
	}, [params, date])

	useEffect(() => {
		getSuppliers()
	}, [])

	const handleInputChange = (dailyIngredientListID: string, field: string, value: any) => {
		const updatedData = data.map(item => {
			if (item.dailyIngredientListID === dailyIngredientListID) {
				const newItem = { ...item, [field]: value };
				if (field === 'price') {
					newItem.total = newItem.quantity * Number(value);
				}
				return newItem;
			}
			return item;
		});
		setData(updatedData);
	};

	const assignSupplier = async (record: IngredientItem, value: string) => {
		try {
			setLoading(true)
			const res = await axiosInstance.post<any, any>("Ingredient/AssignSupplier", {
				dailyIngredientListID: record.dailyIngredientListID,
				supplierID: value,
				price: record?.price
			})
			if (!!res?.isError) return
			getListIngredient()
		} finally {
			setLoading(false)
		}
	}

	const columns = [
		{
			title: "STT",
			dataIndex: 'STT',
			key: 'STT',
			width: 50,
			render: (_: any, record: IngredientItem, index: number) => (
				<div className="text-center">{params?.PageSize * (params?.CurrentPage - 1) + index + 1}</div>
			),
		},
		{ title: 'Tên nguyên liệu', dataIndex: 'ingredientName', key: 'ingredientName' },
		{ title: 'Số lượng', dataIndex: 'quantity', key: 'quantity', render: (quantity: any) => (<> {quantity ? parseFloat(quantity).toFixed(2) : '0'}</>)},
		{ title: 'Đơn vị', dataIndex: 'unit', key: 'unit' },
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (_: any, record: IngredientItem) => (
				<Input
					value={record.price}
					onChange={(e) => handleInputChange(record.dailyIngredientListID, 'price', +e.target.value)}
				/>
			),
		},
		{
			title: 'Tổng tiền',
			dataIndex: 'total',
			key: 'total',
			render: (total: number) => total.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }),
		},
		{
			title: 'Nhà cung cấp',
			dataIndex: 'supplierID',
			key: 'supplierID',
			render: (_: any, record: IngredientItem) => (
				<Select
					value={record?.supplierID}
					onChange={async (value) => {
						await assignSupplier(record, value)
					}}
					style={{ width: '100%' }}
					placeholder="Chọn nhà cung cấp"
					disabled={!!record?.supplierID ? true : false}
				>
					{suppliers.map((supplier, idx) => (
						<Option key={idx} value={supplier?.supplierID}>
							{supplier?.supplierName}
						</Option>
					))}
				</Select>
			),
		},
		{
			title: 'Ngày nhận hàng',
			dataIndex: 'requireDate',
			key: 'requireDate',
			render: (value: any) => (
				<div>{dayjs(value).format("DD/MM/YYYY")}</div>
			),
		},
	];

	return (
		<Spin spinning={loading}>
			<Form layout="vertical">
				<div className="p-4 mt-4">
					<div className="flex items-center justify-between mb-4">
						<h1 className="mb-4 uppercase font-semibold">Quản lý nguyên liệu</h1>
						<DatePicker
							value={date}    
							onChange={(newDate) => setDate(dayjs(newDate, 'DD/MM').add(12, 'hour'))}
							className="w-48"
						/>
					</div>
					<Table
						columns={columns}
						dataSource={data}
						rowKey="key"
						size="small"
						pagination={false}
					/>
					<Pagination
						current={params.CurrentPage}
						pageSize={params.PageSize}
						total={total}
						pageSizeOptions={['10', '15', '20']}
						showSizeChanger
						onChange={(page, pageSize) =>
							setParams((prev) => ({
								...prev,
								CurrentPage: page,
								PageSize: pageSize,
							}))
						}
						style={{ marginTop: '16px' }}
					/>
				</div>
			</Form>
		</Spin>
	);
};

export default Ingredient;
