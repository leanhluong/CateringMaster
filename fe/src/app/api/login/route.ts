import { COOKIE_KEYS } from '@/constant';
import { LoginResponse } from '@/types';
import { cookies } from 'next/headers';
export const POST = async (request: Request) => {
	const body = (await request.json()) as LoginResponse;
	const cookieStore = cookies();
	cookieStore.set(COOKIE_KEYS.EMAIL, body.object?.email?.toString() ?? '');
	cookieStore.set(COOKIE_KEYS.EXPIRED_DATE, body.object?.expiredDate?.toString() ?? '');
	cookieStore.set(COOKIE_KEYS.FULLNAME, body.object?.fullName?.toString() ?? '');
	cookieStore.set(COOKIE_KEYS.TOKEN, body.object?.token?? '');
	cookieStore.set(COOKIE_KEYS.CUSTOMER_ID, body.object?.customerID?.toString() ?? '');
	cookieStore.set(COOKIE_KEYS.ROLE_TYPE, body.object?.roleType?.toString() ?? '');
	cookieStore.set(COOKIE_KEYS.USER_ID, body.object?.userID?.toString() ?? '');

	return Response.json(true);
};
