'use client';

import { ResponseData } from '@/types';
import { useEffect, useState } from 'react';
import fetcher from './fetcher';
import { parseResponseBody } from './util';
import { parse } from 'path';

interface Options<T> {
	isPublic?: boolean;
	onSucces?: (data: T) => void;
	disableAutoTrigger?: boolean;
}

export const useFetch = <T, U = unknown>(endpoint: string, init?: RequestInit, options?: Options<T>) => {
	const [data, setData] = useState<ResponseData<T>>();
	const [isFetching, setIsFetching] = useState(false);
	const [error, setError] = useState();

	const fetchData = async (body?: U) => {
		setIsFetching(true);
		const _init = {...init, body: JSON.stringify(body)} satisfies RequestInit;
		try {
			await fetcher(endpoint, _init, options?.isPublic)
				.then(parseResponseBody<ResponseData<T>>)
				.then((resp) => {
					setData(resp);
					options?.onSucces?.(resp.object)
					return resp;
				});

			// const data = await fetcher(endpoint, _init, options?.isPublic);
			// const data2 = await parseResponseBody<ResponseData<T>>(data);
			// setData(data2);
			// options?.onSucces?.(data2 as T);
		} catch (error) {
			setError(error as any);
			console.error('===ERROR===', error);
		} finally {
			setIsFetching(false);
		}
	};

	const trigger = (body?: U) => {
		fetchData(body);
	};

	useEffect(() => {
		if (!options?.disableAutoTrigger) {
			trigger();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return { data, isFetching, trigger, error };
};
