'use client';

import { PUBLIC_ENDPOINTS } from '@/api/constants';
import fetcher from '@/api/fetcher';
import { CustomerResponse, ResponseData } from '@/types';
import { Pagination, Table } from 'antd';
import { useEffect, useState } from 'react';

const ListCustomerName = () => {
	const [data, setData] = useState<ResponseData<CustomerResponse>>();
	const [loading, setLoading] = useState(false);

	const [params, setParams] = useState({
		TextSearch: '',
		PageSize: 10,
		CurrentPage: 1,
	});

	const fetchCustomers = async () => {
		setLoading(true);
		try {
			const response = await fetcher(
				`${PUBLIC_ENDPOINTS.LIST_CUSTOMER}?PageSize=${params.PageSize}&CurrentPage=${params.CurrentPage}`,
				{ method: 'GET' },
				true,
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

	console.log('123123', data);

	const columns = [
		{
			title: 'STT',
			dataIndex: 'index',
			key: 'index',
		},
		{
			title: 'Company Name',
			dataIndex: 'companyName',
			key: 'companyName',
		},
		{
			title: 'Address',
			dataIndex: 'address',
			key: 'address',
		},
	];

	return (
		<div className='flex min-h-svh items-center bg-gray-100'>
			<div className='mx-auto max-w-6xl rounded-lg bg-white p-8 shadow-lg'>
				<h2 className='mb-6 text-center text-3xl font-semibold text-gray-800'>Customer List</h2>
				<Table
					columns={columns}
					//dataSource={data?.object?.customers || []}
					dataSource={data?.object?.customers?.map((item: any, index: number) => {
						return {
							...item,
							index: index + 1 + (params.CurrentPage - 1) * params.PageSize,
						};
					})}
					loading={loading}
					pagination={false}
					rowKey='companyName'
				/>
				<Pagination
					current={params.CurrentPage}
					pageSize={params.PageSize}
					total={data?.object?.Total}
					onChange={(page) =>
						setParams((pre) => ({
							...pre,
							CurrentPage: page,
						}))
					}
					style={{ marginTop: '16px' }}
				/>
			</div>
		</div>
	);
};
export default ListCustomerName;
