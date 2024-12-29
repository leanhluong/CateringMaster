'use client';
import React, { useEffect, useState } from 'react';
import { Button, Input, Pagination, Spin } from 'antd';
import fetcher from '@/api/fetcher';
import { PUBLIC_ENDPOINTS } from '@/api/constants';
import { ResponseData } from '@/types';
import { CalendarOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';

const tags = [
	'thịt kho tàu',
	'xuất ăn công nghiệp',
	'lý do lựa chọn dịch vụ',
	'Stavi',
	'cơm trưa Hà Nội',
	'giao cơm trưa ở Hà Nội',
	'cơm hộp Hà Nội ngon',
	'ship cơm Hà Nội',
	'cơm hộp Hà Nội giao tận nơi',
	'giao cơm hộp',
];

export interface Blog {
	postID: string;
	title: string;
	coverImageUrl: string;
	summary: string;
	isPublic: boolean;
	publishDate: string;
}

export interface BlogResponse {
	Total?: number;
	PostList?: Blog[];
}

const Blogs = () => {
	const router = useRouter();
	const [data, setData] = useState<ResponseData<BlogResponse>>();
	const [loading, setLoading] = useState(false);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 6,
		CurrentPage: 1,
	});

	const fetchBlogs = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.LIST_BlOG_PUBLIC}?TextSearch=${params.TextSearch}&PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result);
		} catch (error) {
			console.error('Error', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchBlogs();
	}, [params]);

	const handleSearch = (value: string) => {
		setParams((prev) => ({
			...prev,
			TextSearch: value,
			CurrentPage: 1,
		}));
	};

	return (
		<div className='mt-20'>
			<div className='mb-6 flex justify-center'>
				<Input
					placeholder='Tìm kiếm bài viết...'
					allowClear
					prefix={<SearchOutlined />}
					style={{ width: '100%', maxWidth: '600px' }}
					onChange={(e) =>
						setParams((prev) => ({
							...prev,
							TextSearch: e.target.value,
						}))
					}
				/>
			</div>
			<div className='container mx-auto flex gap-6 px-4 py-6'>
				<div className='flex-1'>
					{loading ? (
						<div className='flex h-72 items-center justify-center'>
							<Spin size='large' />
						</div>
					) : (
						<>
							{data?.object?.PostList?.length === 0 ? (
								<div className='text-center text-lg text-gray-500'>
									Không tìm thấy bài viết nào liên quan đến từ khóa.
								</div>
							) : (
								<div className='grid gap-6 md:grid-cols-3'>
									{data?.object?.PostList?.map((blog: Blog) => (
										<div
											key={blog.postID}
											className='group overflow-hidden rounded-lg bg-white shadow-md transition-shadow hover:shadow-lg'
										>
											<img
												src={blog.coverImageUrl}
												alt={blog.title}
												onClick={() => router.push(`/blog-detail?postID=${blog.postID}`)}
												className='h-48 w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105'
											/>
											<div className='p-4'>
												<h2 className='text-lg font-semibold text-gray-800 group-hover:text-blue-600'>{blog.title}</h2>
												<div className='my-2 text-sm text-gray-500'>
													<CalendarOutlined className='mr-2 text-gray-400' />
													{dayjs(blog.publishDate).format('DD/MM/YYYY')}
												</div>
												<p className='mt-2 line-clamp-3 text-sm text-gray-600'>{blog.summary}</p>
												<Button
													type='primary'
													onClick={() => router.push(`/blog-detail?postID=${blog.postID}`)}
													className='mt-4 p-0 text-blue-500 hover:text-blue-700'
												>
													Xem thêm {`>>`}
												</Button>
											</div>
										</div>
									))}
								</div>
							)}
						</>
					)}
					<div className='mt-6 flex justify-center'>
						<Pagination
							current={params.CurrentPage}
							pageSize={params.PageSize}
							total={data?.object?.Total}
							showSizeChanger
							pageSizeOptions={['5', '10', '15', '20']}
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
				</div>

				<div className='w-1/4 pl-10'>
					<div>
						<h3 className='mb-8 text-lg font-semibold'>Tags</h3>
						<div className='flex flex-col gap-2'>
							{tags.map((tag, index) => (
								<div
									key={index}
									onClick={() => handleSearch(tag)}
									className='cursor-pointer rounded-md px-3 py-1 text-sm text-gray-700 hover:bg-gray-200'
								>
									{tag}
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Blogs;
