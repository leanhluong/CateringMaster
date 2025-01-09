'use client';
import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Form, Modal, Input, InputNumber, Select, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CloseOutlined, DeleteColumnOutlined } from '@ant-design/icons';
import fetcher from '@/api/fetcher';
import AddMenuCateModal from './AddMenuCateModal';
import SubMenuCategoryModal from './SubMenuCategoryModal';
import CreateSubMenuCategoryModal from './CreateSubMenuCategoryModal';

export interface MenuConfig {
	subMenuCateID: number;
	subMenuCateName: string;
	minValue: number;
	maxValue: number;
	menuCateID: number;
	isDelete: boolean;
	menuDishCates: MenuDishCate[];
}

export interface MenuDishCate {
	id: number;
	subMenuCateID: number;
	dishCategoryID: number;
	quantity: number;
	ratio: number;
	dishCategoryName: string;
}

const MenuConfigurationPage = () => {
	const [loading, setLoading] = useState(false);
	const [listMenuCate, setListMenuCate] = useState<any[]>([]);
	const [data, setData] = useState<MenuConfig[]>([]);
	const [dataDetails, setDataDetails] = useState<MenuDishCate[]>([]);
	const [menuCateID, setMenuCateID] = useState<number>(1);
	const [isAddModalVisible, setIsAddModalVisible] = useState(false);
	const [isSubModalVisible, setIsSubModalVisible] = useState(false);
	const [isAddSubModalVisible, setIsAddSubModalVisible] = useState(false);
	const [isEditing, setIsEditing] = useState(false);

	const GetListMenuCate = async () => {
		setLoading(true);
		try {
			const response = await fetcher('/api/Menu/GetListMenuCate', { method: 'GET' }, false);
			const result = await response.json();
			setListMenuCate(result?.object || []);
		} catch (error) {
			console.error('Error', error);
		} finally {
			setLoading(false);
		}
	};

	const getDataMenuConfig = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`/api/Menu/GetListMenuCateForSetting?MenuCateID=${menuCateID}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result?.object || []);
		} catch (error) {
			console.error('Error', error);
		} finally {
			setLoading(false);
		}
	};

	const handleAddMenuCate = async (values: any) => {
		await fetcher('/api/Menu/AddMenuCategory', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(values),
		});
		setIsAddModalVisible(false);
		GetListMenuCate();
	};

	const handleDeleteSubMenuCategory = async (subMenuCateID: number) => {
		try {
			await fetcher(`/api/Menu/DeleteSubMenuCategory?subMenuCateID=${subMenuCateID}`, {
				method: 'DELETE',
			});
			GetListMenuCate();
			getDataMenuConfig();
		} catch (error) {
			console.error('Xoá thất bại:', error);
		}
	};

	const handleDeleteMenuCategory = async (MenuCateID: number) => {
		try {
			await fetcher(`/api/Menu/DeleteMenuCategory?MenuCateID=${MenuCateID}`, {
				method: 'DELETE',
			});
			GetListMenuCate();
			getDataMenuConfig();
		} catch (error) {
			console.error('Xoá thất bại:', error);
		}
	};

	const handleSubMenuCategory = async (values: any) => {
		console.log('Create Sub menu category:', values);
		const response = await fetcher('/api/Menu/UpdateSubMenuCategory', {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(values),
		});
		if (response.status === 200) {
			getDataMenuConfig();
			setIsSubModalVisible(false);
			message.success('Cập nhật loại menu thành công');
		} else {
			message.error('Error: ' + response.status);
		}
	};

	const handleCreateSubMenuCategory = async (values: any) => {
		console.log('Create Sub menu category:', values);
		const response = await fetcher('/api/Menu/AddSubMenuCategory', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(values),
		});
		if (response.status === 200) {
			getDataMenuConfig();
			setIsAddSubModalVisible(false);
			message.success('Thêm loại menu thành công');
		} else {
			message.error('Error: ' + response.status);
		}
	};

	useEffect(() => {
		GetListMenuCate();
	}, []);

	useEffect(() => {
		if (menuCateID) {
			getDataMenuConfig();
		}
	}, [menuCateID]);

	const columns = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
			render: (_: any, __: any, index: number) => <span className='font-medium'>{index + 1}</span>,
		},
		{
			title: 'Tên',
			dataIndex: 'subMenuCateName',
			key: 'subMenuCateName',
		},
		{
			title: 'Loại món ăn',
			dataIndex: 'menuDishCates',
			key: 'menuDishCates',
			render: (menuDishCates: MenuDishCate[]) => {
				if (!menuDishCates || menuDishCates.length === 0) {
					return <span className='text-gray-500'>Không có loại món ăn</span>;
				}

				return (
					<div className='space-y-2'>
						{menuDishCates.map((dish) => (
							<div
								key={dish.id}
								className='flex items-center gap-4 rounded-md bg-gray-50 p-2 shadow-sm'
							>
								<Tag
									color='green'
									className='min-w-[150px] font-medium'
								>
									{dish.dishCategoryName}
								</Tag>
								<span className='text-sm text-gray-600'>
									Số lượng: <span className='font-medium'>{dish.quantity}</span>
								</span>
								<span className='text-sm text-gray-600'>
									Tỉ lệ: <span className='font-medium'>{dish.ratio}%</span>
								</span>
							</div>
						))}
					</div>
				);
			},
		},

		{
			title: 'Giá từ',
			dataIndex: 'minValue',
			key: 'minValue',
			render: (minValue: number) => <span className='font-medium text-green-600'>{minValue}</span>,
		},
		{
			title: 'Đến giá',
			dataIndex: 'maxValue',
			key: 'maxValue',
			render: (maxValue: number) => <span className='font-medium text-red-600'>{maxValue}</span>,
		},
		{
			title: 'Hành động',
			key: 'action',
			render: (_: any, record: any) => (
				<div className='mr-2 flex'>
					<Button
						type='link'
						icon={<EditOutlined />}
						onClick={() => {
							setIsSubModalVisible(true);
							setIsEditing(true);
							setDataDetails(record);
						}}
					>
						Sửa
					</Button>
					<Popconfirm
						title='Bạn có chắc chắn xoá?'
						onConfirm={() => handleDeleteSubMenuCategory(record?.subMenuCateID)}
					>
						<Button
							type='link'
							icon={<DeleteOutlined />}
						>
							Xoá
						</Button>
					</Popconfirm>
				</div>
			),
		},
	];

	return (
		<div className='min-h-screen bg-gray-100 p-6'>
			<div className='rounded-lg bg-white p-6 shadow-md'>
				<h1 className='mb-6 text-2xl font-bold text-gray-700'>Quản lý loại thực đơn</h1>
				<div className='mb-4 flex flex-wrap gap-2'>
					{listMenuCate.map((obj: any) => (
						<div
							key={obj.menuCateID}
							className={`group relative flex items-center rounded-md border px-3 text-sm font-medium shadow-sm transition-all duration-300 ${
								menuCateID === obj.menuCateID
									? 'border-green-500 bg-green-100 text-green-700'
									: 'border-gray-300 bg-gray-50 text-gray-700 hover:border-green-500 hover:bg-green-50 hover:text-green-700'
							}`}
							onClick={() => setMenuCateID(obj.menuCateID)}
						>
							<span className='truncate'>{obj.menuCateName}</span>

							<Popconfirm
								title='Bạn có chắc chắn xoá?'
								onConfirm={() => handleDeleteMenuCategory(obj.menuCateID)}
							>
								<button
									className='absolute bottom-5 right-0 rounded p-1 text-gray-400 transition-all duration-200 hover:text-red-500'
									onClick={(e) => {
										e.stopPropagation();
									}}
								>
									<DeleteOutlined />
								</button>
							</Popconfirm>
						</div>
					))}

					<div
						onClick={() => setIsAddModalVisible(true)}
						className='flex cursor-pointer items-center rounded-md border border-dashed border-gray-300 px-3 py-2 text-sm font-medium text-gray-500 shadow-sm transition-all duration-300 hover:border-green-500 hover:bg-green-50 hover:text-green-600'
					>
						<PlusOutlined className='mr-1 text-base' />
						<span>Thêm loại xuất ăn</span>
					</div>
				</div>

				<Table
					columns={columns}
					dataSource={data}
					loading={loading}
					pagination={false}
					rowKey={(record) => record.subMenuCateID}
					bordered
				/>
				<div className='mt-4 flex justify-center'>
					<Button
						type='dashed'
						icon={<PlusOutlined />}
						onClick={() => {
							setIsAddSubModalVisible(true);
						}}
					>
						Thêm loại món ăn
					</Button>
				</div>
			</div>

			<AddMenuCateModal
				visible={isAddModalVisible}
				onOk={handleAddMenuCate}
				onCancel={() => setIsAddModalVisible(false)}
			/>
			<CreateSubMenuCategoryModal
				visible={isAddSubModalVisible}
				onOk={handleCreateSubMenuCategory}
				onCancel={() => setIsAddSubModalVisible(false)}
				menuCateID={menuCateID}
			/>
			<SubMenuCategoryModal
				visible={isSubModalVisible}
				onOk={handleSubMenuCategory}
				onCancel={() => setIsSubModalVisible(false)}
				isEditing={isEditing}
				data={dataDetails}
			/>
		</div>
	);
};

export default MenuConfigurationPage;
