import { ResponseData } from "@/types";

export const parseResponseBody = <P extends ResponseData<T>, T = unknown>(resp: Response) => {
	try {
		if (!resp.ok && resp.status !== 400) {
			throw new Error('Failed to fetch data');
		}
		return resp.json() as Promise<P>;
	} catch (error) {
		console.error(error);
		return Promise.resolve({ object: undefined, isError: true } as P);
	}
};