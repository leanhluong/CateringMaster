'use client';

import { useEffect, useState } from "react";
import fetcher from "./fetcher";

export const useFetch = <T,>(endpoint: string, init?: RequestInit) => {
    const [data, setData] = useState<T | null>(null)
    const [isFetching, setIsFetching] = useState(false);
    // const [error, setError] = useState()

    const fetchData = async () => {
        return await fetcher(endpoint, init).then(resp => resp.json()).then(resp => setData(resp))
    }

    const refetch = () => {
        fetchData()
    }

    useEffect(() => {
        setIsFetching(true)
        refetch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return { data, isFetching, refetch }
}