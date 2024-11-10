'use client';

import { PUBLIC_ENDPOINTS } from '@/api/constants';
import { useFetch } from '@/api/useFetch';
import { CustomerResponse } from '@/types';

const ListCustomerName = () => {
	const { data,  } = useFetch<CustomerResponse>(PUBLIC_ENDPOINTS.LIST_CUSTOMER, {}, {isPublic: true});
	console.log('123123', data);
	return (
		<div className='flex min-h-screen items-center justify-center bg-gray-100'>
			<div className='mx-auto w-full max-w-4xl rounded-lg bg-white p-8 shadow-lg'>
				<h2 className='mb-6 text-center text-3xl font-semibold text-gray-800'>Customer List</h2>
				<div className='overflow-x-auto'>
					<table className='min-w-full border border-gray-300 bg-white'>
						<thead>
							<tr className='border-b text-left text-gray-700'>
								<th className='p-4 font-semibold'>Company Name</th>
								<th className='p-4 font-semibold'>Address</th>
							</tr>
						</thead>
						<tbody>
							{data?.object?.customers?.map((customer) => {
								return (
									<tr className='border-b transition duration-300 hover:bg-gray-100'>
										<td className='p-4'>{customer.companyName}</td>
										<td className='p-4'>{customer.address}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
};
export default ListCustomerName;
