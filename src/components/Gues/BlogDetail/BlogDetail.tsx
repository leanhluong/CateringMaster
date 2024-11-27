'use client';
import React, { useEffect, useState } from 'react';
import fetcher from '@/api/fetcher';
import { Spin } from 'antd';
import { PUBLIC_ENDPOINTS } from '@/api/constants';
import dayjs from 'dayjs';
import { CalendarOutlined } from '@ant-design/icons';
import { useRouter, useSearchParams } from 'next/navigation';


interface Blog {
	postID: string;
	title: string;
	publishDate: string;
	coverImageUrl: string;
	summary: string;
}

interface BlogDetailContent {
	title: string;
	publishDate: string;
	coverImageUrl: string;
	content: string;
}

const BlogDetail = () => {
	const [content, setContent] = useState<any>();
	const [data, setData] = useState<any>();

	const searchParams = useSearchParams();
    const postID = searchParams.get('postID');
	const router = useRouter(); 


	const [loading, setLoading] = useState(true);
	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 6,
		CurrentPage: 2,
	});

	const fetchDetail = async () => {
		if (!postID) return; 
		try {
			setLoading(true);
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.BlOG_DETAIL}?PostID=${postID}`,
				{ method: 'GET' },
				true,
			);
			const result = await response.json();
			setContent(result?.object);
		} catch (error) {
			console.error('Error fetching detail:', error);
		} finally {
			setLoading(false);
		}
	};

	const fetchBlogs = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.LIST_BlOG_PUBLIC}?PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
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
		fetchDetail();
		fetchBlogs();
		
		//history.pushState(null, '', `123`);
	}, [params, postID]);


	return (
		<div className='container mx-auto mt-20 px-4'>
			{loading ? (
				<div className='flex h-72 items-center justify-center'>
					<Spin size='large' />
				</div>
			) : (
				<div className='container mx-auto mt-20 px-4'>
					<h1 className='mb-4 text-3xl font-bold'>{content?.title}</h1>
					<div className='mb-4 text-sm text-gray-500'>
						<span>Đăng vào: {dayjs(content?.publishDate).format('DD/MM/YYYY')}</span>
					</div>
					<img
						src={content?.coverImageUrl}
						alt={content?.title}
						className='mb-6 h-auto max-h-96 w-full rounded-lg object-cover'
					/>
					<div className='max-w-none p-10'>
						<div dangerouslySetInnerHTML={{ __html: content?.content }} />
					</div>
					<div className='w-full md:w-1/2'>
						<div className='mb-6'>
							<h1 className='text-2xl font-bold'>An Anh Catering</h1>
							<ul className='mt-4 space-y-2'>
								<li>
									<span className='font-semibold'>Địa chỉ:</span> Thôn Thượng, Xã Bình Lãng, Huyện Tứ Kỳ, Tỉnh Hải Dương, Việt Nam
								</li>
								<li>
									<span className='font-semibold'>Điện thoại:</span> <span className='text-red-500'>0972.650.559 / 0916552537</span>
								</li>
								<li>
									<span className='font-semibold'>Email:</span> AnAnh10490@gmail.com
								</li>
								<li>
									<span className='font-semibold'>Thời gian làm việc:</span> Thứ 2 – Chủ nhật
								</li>
							</ul>
						</div>
					</div>
					<h2 className='mb-4 text-3xl font-semibold text-blue-500'>Bài viết liên quan</h2>
					<div className='mx-auto grid gap-6 px-4 py-6 md:grid-cols-2 lg:grid-cols-3 '>
						{data?.object?.PostList?.map((blog: Blog) => (
							<div
								onClick={()=> router.push(`/blog-detail?postID=${blog.postID}`)}
								key={blog.postID}
								className='mb-6 rounded-lg bg-white shadow-md cursor-pointer'
							>
								<img
									src={blog.coverImageUrl}
									alt={blog.title}
									className='h-48 w-full object-cover'
								/>
								<div className='p-4'>
									<h2 className='text-lg font-semibold'>{blog.title}</h2>
									<div className='my-5 text-sm text-gray-500'>
										<CalendarOutlined className='mr-2 text-gray-400' />
										{dayjs(blog.publishDate).format('DD/MM/YYYY')}
									</div>
									<p className='my-2 line-clamp-3 text-sm text-gray-700'>{blog.summary}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default BlogDetail;
