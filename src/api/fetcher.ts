import { redirect } from "next/navigation";
import { getCookie, logout } from "./actions/authentication";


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
    return fetch(`${API_URL}${endpoint}`, _init).then((res) => {
        if (res.status === 401) {
            if (typeof window === 'undefined') redirect('/login')
            else logout()
        }
        return res;
    });
};

export default fetcher;
