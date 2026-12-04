import fetcher from '@/api/fetcher';
import {ENDPOINTS } from '../../constants';

export const changePassword = async (body: unknown) => {
	return await fetcher(`${ENDPOINTS.CHANGE_PASSWORD}`, {
        method: 'POST',
        body: JSON.stringify(body),
	});
};
