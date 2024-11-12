import { redirect } from 'next/navigation';
import { getCookie, logout } from './actions/authentication';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

const fetcher = async (endpoint: RequestInfo | URL, init?: RequestInit, isPublic: boolean = false) => {
	const token = await getCookie('token');
	const authorizationHeader: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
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
	// return fetch(`${API_URL}${endpoint}`, _init).then((res) => {
	//     if (res.status === 401) {
	//         if (typeof window === 'undefined') redirect('/login')
	//         else logout()
	//     }
	//     return res;
	//});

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

// import { redirect } from "next/navigation";
// import { getCookie, logout } from "./actions/authentication";

// const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

// const fetcher = async (
//   endpoint: RequestInfo | URL,
//   init?: RequestInit,
//   isPublic: boolean = false
// ) => {
//   const token = await getCookie('token');
//   const authorizationHeader: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

//   const _init: RequestInit = {
//     credentials: 'same-origin',
//     ...init,
//     headers: {
//       Accept: 'application/json, text/plain, */*',
//       'Content-Type': 'application/json',
//       ...(isPublic ? {} : authorizationHeader),
//       ...init?.headers,
//     },
//   };

//   const response = await fetch(`${API_URL}${endpoint}`, _init);

//   // Kiểm tra nếu response trả về status 401 (Unauthorized)
//   if (response.status === 401) {
//     if (typeof window === 'undefined') {
//       redirect('/login');
//     } else {
//       window.location.href = '/login';
//     }
//     return null; // Dừng hàm nếu bị redirect
//   }

//   // Kiểm tra status và parse dữ liệu nếu thành công
//   if (response.ok) {
//     return response.json(); // Parse dữ liệu thành JSON
//   } else {
//     // Nếu có lỗi khác, trả về thông tin lỗi
//     const error = await response.json();
//     throw new Error(error?.message || 'Something went wrong');
//   }
// };

// export default fetcher;
