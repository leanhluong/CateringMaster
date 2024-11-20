import { COOKIE_KEYS } from '@/constant';
import { cookies } from 'next/headers';

export const GET = async () => {
  const cookieStore = cookies();

  cookieStore.delete(COOKIE_KEYS.EMAIL);
  cookieStore.delete(COOKIE_KEYS.EXPIRED_DATE);
  cookieStore.delete(COOKIE_KEYS.FULLNAME);
  cookieStore.delete(COOKIE_KEYS.TOKEN);
  cookieStore.delete(COOKIE_KEYS.USERNAME);
  cookieStore.delete(COOKIE_KEYS.COMPANY_NAME);

  return Response.json({ success: true });
};
