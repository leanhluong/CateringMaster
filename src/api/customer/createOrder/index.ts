import fetcher from '@/api/fetcher';
import { CUSTOMER_ENDPOINTS } from '../../constants';

export const creatOrder = async (body: unknown) => {
	return await fetcher(`${CUSTOMER_ENDPOINTS.CREATE_ORDER}`, {
		method: 'POST',
		body: JSON.stringify(body),
	});
};
