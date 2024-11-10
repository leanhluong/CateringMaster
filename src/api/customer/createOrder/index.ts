import fetcher from '@/api/fetcher';
import { CUSTOMER_ENDPOINTS, ENDPOINTS } from '../../constants';

export const creatOrder = async (body: unknown) => {
	return await fetcher(`${CUSTOMER_ENDPOINTS.CREATE_ORDER}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(body),
	});
};
