"use client";
import React, { useState, useEffect } from 'react';
import { Table, Form, DatePicker, Select, Input, Pagination } from 'antd';
import dayjs from 'dayjs';

const { Option } = Select;

const ingredientList = [
	{ index: 1, name: 'Phở Bò', quantity: 10, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 2, name: 'Bánh Mì', quantity: 20, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 3, name: 'Gỏi Cuốn', quantity: 15, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Hết hàng' },
	{ index: 4, name: 'Cơm Tấm', quantity: 5, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 5, name: 'Mì Quảng', quantity: 7, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 6, name: 'Phở Bò', quantity: 10, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 7, name: 'Bánh Mì', quantity: 20, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 8, name: 'Gỏi Cuốn', quantity: 15, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Hết hàng' },
	{ index: 9, name: 'Cơm Tấm', quantity: 5, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
	{ index: 10, name: 'Mì Quảng', quantity: 7, price: '', unit: 'kg', total: '', supplier: "Nhà cung cấp A", status: 'Còn hàng' },
];

interface IngredientItem {
	key: number;
	name: string;
	quantity: number;
	unit: string;
	price: number;
	total: number;
	supplier: string[];
	dateReceived: string;
}

const suppliersList = ['Nhà cung cấp B', 'Nhà cung cấp C', 'Nhà cung cấp D'];

const Ingredient = () => {
	const [data, setData] = useState<IngredientItem[]>([]);
	const [date, setDate] = useState(dayjs());
	const [dropdownOpen, setDropdownOpen] = useState<number | null>(null);
	const [currentPage, setCurrentPage] = useState(1);
	const [pageSize, setPageSize] = useState(5);

	useEffect(() => {
		const updatedData = ingredientList.map(item => ({
			key: item.index,
			name: item.name,
			quantity: item.quantity,
			unit: item.unit,
			price: Number(item.price),
			total: Number(item.total),
			supplier: [item.supplier],
			dateReceived: '',
		}));
		setData(updatedData);
	}, []);

	const handleInputChange = (key: number, field: string, value: any) => {
		const updatedData = data.map(item =>
			item.key === key ? { ...item, [field]: value } : item
		);
		setData(updatedData);
	};

	const handleSelectChange = (value: string[], key: number) => {
		handleInputChange(key, 'supplier', value);
		setDropdownOpen(null);
	};

	const columns = [
		{ title: 'STT', dataIndex: 'key', key: 'key' },
		{ title: 'Tên nguyên liệu', dataIndex: 'name', key: 'name' },
		{ title: 'Số lượng', dataIndex: 'quantity', key: 'quantity' },
		{ title: 'Đơn vị', dataIndex: 'unit', key: 'unit' },
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (_: any, record: IngredientItem) => (
				<Input
					value={record.price}
					onChange={(e) => handleInputChange(record.key, 'price', e.target.value)}
				/>
			),
		},
		{
			title: 'Tổng tiền',
			dataIndex: 'total',
			key: 'total',
			render: (_: any, record: IngredientItem) => (
				<Input
					value={record.total}
					onChange={(e) => handleInputChange(record.key, 'total', e.target.value)}
				/>
			),
		},
		{
			title: 'Nhà cung cấp',
			dataIndex: 'supplier',
			key: 'supplier',
			render: (_: any, record: IngredientItem) => (
				<Select
					mode="tags"
					value={record.supplier}
					open={dropdownOpen === record.key}
					onDropdownVisibleChange={(open) => setDropdownOpen(open ? record.key : null)}
					onChange={(value) => handleSelectChange(value, record.key)}
					style={{ width: '100%' }}
					placeholder="Chọn nhà cung cấp"
				>
					{suppliersList.map((supplier) => (
						<Option key={supplier} value={supplier}>
							{supplier}
						</Option>
					))}
				</Select>
			),
		},
		{
			title: 'Ngày nhận hàng',
			dataIndex: 'dateReceived',
			key: 'dateReceived',
			render: (_: any, record: IngredientItem) => (
				<DatePicker
					value={record.dateReceived ? dayjs(record.dateReceived) : null}
					onChange={(date) => handleInputChange(record.key, 'dateReceived', date?.format('YYYY-MM-DD') || '')}
					style={{ width: '100%' }}
				/>
			),
		},
	];

	return (
		<Form layout="vertical">
			<div className="p-4 mt-4">
				<div className="flex items-center justify-between mb-4">
					<h1 className="mb-4 uppercase font-semibold">Quản lý nguyên liệu</h1>
					<DatePicker
						value={date}
						onChange={(newDate) => setDate(newDate)}
						className="w-48"
					/>
				</div>
				<Table
					columns={columns}
					dataSource={data.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
					pagination={false}
					rowKey="key"
					size="small"
				/>
				<Pagination
					current={currentPage}
					pageSize={pageSize}
					total={data.length}
					onChange={(page) => setCurrentPage(page)}
					style={{ marginTop: '16px' }}
				/>
			</div>
		</Form>
	);
};

export default Ingredient;
