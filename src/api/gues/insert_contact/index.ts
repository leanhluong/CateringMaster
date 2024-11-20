import fetcher from '@/api/fetcher';
import {PUBLIC_ENDPOINTS } from '../../constants';

export const insertContact = async (body: unknown) => {
	return await fetcher(`${PUBLIC_ENDPOINTS.INSERT_GUEST_CONTACT}`, {
        method: 'POST',
        body: JSON.stringify(body),
	});
};
