'use client';

import { ResponseData } from '@/types';
import { useEffect, useState } from 'react';
import fetcher from './fetcher';
import { parseResponseBody } from './util';

export const useFetch = <T>(endpoint: string, init?: RequestInit, isPublic: boolean = false) => {
	const [data, setData] = useState<ResponseData<T>>();
	const [isFetching, setIsFetching] = useState(false);
	const [error, setError] = useState();

	const fetchData = async () => {
		setIsFetching(true);
		try {
			await fetcher(endpoint, init, isPublic)
				.then(parseResponseBody<ResponseData<T>>)
				.then((resp) => {
					setData(resp);
					return resp;
				});
		} catch (error) {
			setError(error as any);
			console.error('===ERROR===', error);
		} finally {
			setIsFetching(false);
		}
	};

	const refetch = () => {
		fetchData();
	};

	useEffect(() => {
		refetch();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return { data, isFetching, refetch, error };
};
