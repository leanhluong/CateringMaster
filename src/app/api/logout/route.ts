import { COOKIE_KEYS } from '@/constant';
import { cookies } from 'next/headers';

export const GET = async () => {
  const cookieStore = cookies();

  cookieStore.delete(COOKIE_KEYS.EMAIL);
  cookieStore.delete(COOKIE_KEYS.EXPIRED_DATE);
  cookieStore.delete(COOKIE_KEYS.FULLNAME);
  cookieStore.delete(COOKIE_KEYS.TOKEN);
  cookieStore.delete(COOKIE_KEYS.CUSTOMER_ID);
  cookieStore.delete(COOKIE_KEYS.ROLE_TYPE);
  cookieStore.delete(COOKIE_KEYS.USER_ID);

  return Response.json({ success: true });
};
