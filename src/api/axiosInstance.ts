// src/utils/axiosInstance.js
import { TOKEN } from '@/constant/cookieKeys';
import axios from 'axios';
import { getCookie } from 'cookies-next';

const getToken = getCookie(TOKEN)?.toString() ?? '' ;
const getTokentoken = getCookie('token');

const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'Authorization':  getTokentoken
    },
});

axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = getTokentoken;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.log('Unauthorized, redirecting...');
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;
