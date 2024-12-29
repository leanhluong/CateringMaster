'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { Input, Button, Space, Pagination, Select, Switch } from 'antd';
import { EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import axiosInstance from '@/api/axiosInstance';
import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import fetcher from '@/api/fetcher';
const Image = dynamic(() => import('antd').then((mod) => mod.Image), { ssr: false });
const BlogModal = dynamic(() => import('./components/BlogModal'), { ssr: false });
const ViewBlogModal = dynamic(() => import('./components/ViewBlogModal'), { ssr: false });
const ModalChangeStatus = dynamic(() => import('./components/SwitchModal'), { ssr: false });
const Table = dynamic(() => import('antd').then((mod) => mod.Table), { ssr: false });

const BlogManagement = () => {
	const [isLoading, setLoading] = useState(true);
	const [modalVisible, setModalVisible] = useState(false);
	const [modal, setModal] = useState(false);
	const [idBlogEdit, setIdBlogEdit] = useState();
	const [data, setData] = useState({} as any);
	const [openModalChangeStatus, setOpenModalChangeStatus] = useState(false);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
		IsPublic: '',
	});

	const getListPostForManage = async () => {
		try {
			setLoading(true);
			const response = await fetcher(
				`/api/Post/GetListPostForManage?TextSearch=${params.TextSearch}&IsPublic=${params.IsPublic}&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
				{ method: 'GET' },
			);
			const result = await response.json();
			setData(result?.object);
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		getListPostForManage();
	}, [params, modalVisible, modal]);

	const columns = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
		},
		{
			title: 'Tiêu đề',
			dataIndex: 'title',
			key: 'title',
			render: (text: string, record: any) => {
				const maxWords = 10;
				const truncatedText =
					text.split(' ').length > maxWords ? text.split(' ').slice(0, maxWords).join(' ') + '...' : text;

				return (
					<div className='flex items-center gap-2'>
						<Image
							src={record.coverImageUrl}
							alt={text || 'No title'}
							width={50}
							height={50}
							style={{ objectFit: 'cover', borderRadius: '4px' }}
						/>

						<span
							className='overflow-hidden truncate whitespace-nowrap'
							title={text}
						>
							{truncatedText}
						</span>
					</div>
				);
			},
		},
		{
			title: 'Ngày công bố',
			dataIndex: 'publishDate',
			key: 'publishDate',
			render: (value: any) => <div>{dayjs(value).format('YYYY/MM/DD')}</div>,
		},
		{
			title: 'Ngày tạo',
			dataIndex: 'createdDate',
			key: 'createdDate',
			render: (value: any) => <div>{dayjs(value).format('YYYY/MM/DD')}</div>,
		},
		{
			title: 'Người tạo',
			dataIndex: 'createdBy',
			key: 'createdBy',
		},
		// {
		//     title: "Trạng thái",
		//     dataIndex: "isPublic",
		//     key: "isPublic",
		//     render: (isPublic: boolean) => (
		//         <span
		//             className={`px-2 py-1 text-sm font-medium rounded border ${isPublic
		//                 ? "bg-green-100 text-green-700 border-green-500"
		//                 : "bg-red-100 text-red-700 border-red-500"
		//                 }`}
		//         >
		//             {isPublic ? "Đã bật" : "Đã tắt"}
		//         </span>
		//     ),
		// },
		{
			title: 'Hành động',
			key: 'action',
			render: (_: any, record: any) => (
				<Space size='middle'>
					<Button
						icon={<EyeOutlined />}
						onClick={() => {
							setIdBlogEdit(record.postID);
							setModal(record.postID);
						}}
					/>
					<Button
						icon={<EditOutlined />}
						onClick={() => {
							setIdBlogEdit(record.postID);
							setModalVisible(record);
						}}
					/>
					<Switch
						checked={record.isPublic}
						onChange={() => setOpenModalChangeStatus(record)}
					/>
				</Space>
			),
		},
	];

	return (
		<Suspense fallback={<div>Loading...</div>}>
			<div className='p-4'>
				<div className='mb-4 flex items-center justify-between'>
					<Input.Search
						placeholder='Tìm kiếm bài viết'
						enterButton
						onChange={(value) => {
							setParams((pre) => ({
								...pre,
								TextSearch: value.target.value,
							}));
						}}
						style={{ width: 250 }}
					/>
					<div className='flex items-center space-x-4'>
						<Select
							placeholder='Lọc theo trạng thái'
							allowClear
							onChange={(value) => {
								setParams((pre) => ({ ...pre, IsPublic: value }));
							}}
							style={{ width: 200 }}
						>
							<Select.Option
								value={true}
								key={1}
							>
								Đã bật
							</Select.Option>
							<Select.Option
								value={false}
								key={2}
							>
								Đã tắt
							</Select.Option>
						</Select>

						<Button
							type='primary'
							icon={<PlusOutlined />}
							onClick={() => {
								setModalVisible(true);
							}}
						>
							Tạo bài viết
						</Button>
					</div>
				</div>

				<Table
					columns={columns}
					loading={isLoading}
					dataSource={data?.PostList?.map((item: any, index: number) => {
						return {
							...item,
							index: index + 1 + (params.CurrentPage - 1) * 10,
						};
					})}
					rowKey='id'
					pagination={false}
				/>
				<Pagination
					current={params.CurrentPage}
					pageSize={params.PageSize}
					total={data?.Total}
					pageSizeOptions={['5', '10', '15', '20']}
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

				{modalVisible && (
					<BlogModal
						handleModalCancel={() => {
							setIdBlogEdit(undefined);
							setModalVisible(false);
						}}
						id={idBlogEdit}
						open={modalVisible}
					/>
				)}
				{modal && (
					<ViewBlogModal
						handleModalCancel={() => {
							setIdBlogEdit(undefined);
							setModal(false);
						}}
						id={idBlogEdit}
						open={modal}
					/>
				)}
				{!!openModalChangeStatus && (
					<ModalChangeStatus
						open={openModalChangeStatus}
						onCancel={() => setOpenModalChangeStatus(false)}
						onOk={getListPostForManage}
					/>
				)}
			</div>
		</Suspense>
	);
};

export default BlogManagement;
