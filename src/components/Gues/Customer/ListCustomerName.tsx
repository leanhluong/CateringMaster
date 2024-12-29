'use client';

import { PUBLIC_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import { CustomerResponse, ResponseData } from '@/types';
import { Pagination, Spin, Table } from 'antd';
import { useEffect, useState } from 'react';

export interface Cus {
	customerId: string;
	companyName: string;
	email: string;
	phoneNumber: string;
	address: string;
	representID: string;
	headChefID: string;
	representFullName: string;
	headChefFullName: string;
	isActive: boolean;
	contractID: string;
}
export interface CusResponse {
	Total?: number;
	customers?: Cus[];
}

const ListCustomerName = () => {
	const [data, setData] = useState<ResponseData<CusResponse>>();
	const [loading, setLoading] = useState(false);

	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 12,
		CurrentPage: 1,
	});

	const fetchCustomers = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.LIST_CUSTOMER}?PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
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
		fetchCustomers();
	}, [params]);

	return (
		<div className='min-h-screen bg-gray-50 px-5 py-10'>
			<div className='mx-auto max-w-7xl'>
				<h1 className='mb-10 text-center text-4xl font-bold'>Khách hàng của chúng tôi</h1>
				{loading ? (
					<div className='flex h-72 items-center justify-center'>
						<Spin size='large' />
					</div>
				) : (
					<div className='grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3'>
						{data?.object?.customers?.map((item) => (
							<div
								key={item.customerId}
								className='group flex min-h-[250px] flex-col items-center justify-between rounded-lg bg-white p-5 shadow-md transition duration-300 hover:shadow-2xl'
							>
								<div className='flex-shrink-0 overflow-hidden'>
									<img
										src={'/images/logo.png'}
										alt={item.companyName || 'Logo'}
										className='mx-auto mb-4 h-24 w-24 object-contain transition-transform duration-300 group-hover:scale-110'
									/>
								</div>
								<h2 className='line-clamp-1 w-full text-center text-lg font-bold'>
									{item.companyName || 'Tên công ty chưa được cung cấp'}
								</h2>
								<p className='mt-4 w-full truncate text-center text-gray-600'>
									{item.address || 'Địa chỉ không khả dụng'}
								</p>
								<div className='mt-4 text-center'>
									<span
										className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
											item.isActive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
										}`}
									>
										{item.isActive ? 'Đang hợp tác' : 'Hết hợp đồng'}
									</span>
								</div>
							</div>
						))}
					</div>
				)}
				<div className='pt-10'>
					<Pagination
						current={params.CurrentPage}
						pageSize={params.PageSize}
						total={data?.object?.Total || 0}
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
		</div>
	);
};

export default ListCustomerName;
