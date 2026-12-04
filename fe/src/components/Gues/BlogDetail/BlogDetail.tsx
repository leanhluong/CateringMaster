'use client';

import React, { useEffect, useState } from 'react';
import fetcher from '@/api/fetcher';
import { Image, Spin } from 'antd';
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
	summary: string;
}

const BlogDetail = () => {
	const [content, setContent] = useState<BlogDetailContent | null>(null);
	const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
	const [loading, setLoading] = useState(true);

	const searchParams = useSearchParams();
	const postID = searchParams.get('postID');
	const router = useRouter();

	// Fetch blog detail
	const fetchDetail = async () => {
		if (!postID) return;
		try {
			setLoading(true);
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.BlOG_DETAIL}?PostID=${postID}`,
				{ method: 'GET' },
				true
			);
			const result = await response.json();
			setContent(result?.object);
		} catch (error) {
			console.error('Error fetching detail:', error);
		} finally {
			setLoading(false);
		}
	};

	// Fetch related blogs
	const fetchRelatedBlogs = async () => {
		try {
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.LIST_BlOG_PUBLIC}?PageSize=6&CurrentPage=2`,
				{ method: 'GET' },
				false
			);
			const result = await response.json();
			setRelatedBlogs(result?.object?.PostList || []);
		} catch (error) {
			console.error('Error fetching related blogs:', error);
		}
	};

	useEffect(() => {
		fetchDetail();
		fetchRelatedBlogs();
	}, [postID]);

	if (loading) {
		return (
			<div className="flex h-72 items-center justify-center">
				<Spin size="large" />
			</div>
		);
	}

	return (
		<div className="container mx-auto mt-12 px-4">
			<div className="blog-detail mx-12 mt-12 pt-12">
				<h1 className="mb-4 text-3xl font-bold text-gray-800 mx-12">{content?.title}</h1>
				<div className="mb-4 text-sm text-gray-500 mx-12">
					<span>Đăng vào: {dayjs(content?.publishDate).format('DD/MM/YYYY')}</span>
				</div>
				<div className="mb-4 text-sm text-gray-500 mx-12">
					<span>{content?.summary}</span>
				</div>
				<img
					src={content?.coverImageUrl}
					alt={content?.title}
					className="mb-6 h-auto max-h-96 w-full rounded-lg object-cover center"
				/>
				<div className='mx-12'>
					<div dangerouslySetInnerHTML={{ __html: content?.content || '' }} />
				</div>
			</div>

			<div className="contact-info my-10">
				<h2 className="text-2xl font-bold">An Anh Catering</h2>
				<ul className="mt-4 space-y-2">
					<li>
						<span className="font-semibold">Địa chỉ:</span> Thôn Thượng, Xã Bình Lãng, Huyện Tứ Kỳ, Tỉnh Hải Dương, Việt Nam
					</li>
					<li>
						<span className="font-semibold">Điện thoại:</span>{' '}
						<span className="text-red-500">0972.650.559 / 0916552537</span>
					</li>
					<li>
						<span className="font-semibold">Email:</span> AnAnh10490@gmail.com
					</li>
					<li>
						<span className="font-semibold">Thời gian làm việc:</span> Thứ 2 – Chủ nhật
					</li>
				</ul>
			</div>

			<h2 className="mb-6 text-3xl font-semibold text-blue-500">Bài viết liên quan</h2>
			<div className="mb-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
				{relatedBlogs.map((blog) => (
					<div
						key={blog.postID}
						onClick={() => router.push(`/blog-detail?postID=${blog.postID}`)}
						className="cursor-pointer overflow-hidden rounded-lg bg-white shadow-md transition-transform hover:scale-105"
					>
						<img
							src={blog.coverImageUrl}
							alt={blog.title}
							className="h-48 w-full object-cover"
						/>
						<div className="p-4">
							<h2 className="text-lg font-semibold text-gray-800">{blog.title}</h2>
							<div className="my-2 text-sm text-gray-500">
								<CalendarOutlined className="mr-2 text-gray-400" />
								{dayjs(blog.publishDate).format('DD/MM/YYYY')}
							</div>
							<p className="line-clamp-3 text-sm text-gray-700">{blog.summary}</p>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default BlogDetail;
