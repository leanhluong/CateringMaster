import { redirect } from 'next/navigation';
import { getCookie, logout } from './actions/authentication';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

const fetcher = async (endpoint: RequestInfo | URL, init?: RequestInit, isPublic: boolean = false) => {
	const token = await getCookie('token');
	const authorizationHeader: HeadersInit = `Bearer ${token}` ? { Authorization: `Bearer ${token}` } : {};
	const _init: RequestInit = {
		credentials: 'same-origin',
		...init,
		headers: {
			Accept: 'application/json, text/plain, */*',
			'Content-Type': 'application/json',
			...(isPublic ? {} : authorizationHeader),
			...init?.headers,
		},
	};

	const response = await fetch(`${API_URL}${endpoint}`, _init);
	if (response.status === 401) {
		if (typeof window === 'undefined') {
			redirect('/login');
		} else {
			logout(); 
		}
	}
	return response;
};

export default fetcher;

