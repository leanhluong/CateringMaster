import { COOKIE_KEYS } from "@/constant";
import { LoginResponse } from "@/types"
import { cookies } from "next/headers"
export const POST = async (request: Request) => {
    const body = await request.json() as LoginResponse;
    console.log('body', body)
    const cookieStore = cookies()
    cookieStore.set(COOKIE_KEYS.EMAIL, JSON.stringify(body.object?.email))
    cookieStore.set(COOKIE_KEYS.EXPIRED_DATE, JSON.stringify(body.object?.expiredDate))
    cookieStore.set(COOKIE_KEYS.FULLNAME, JSON.stringify(body.object?.fullName))
    cookieStore.set(COOKIE_KEYS.TOKEN, JSON.stringify(body.object?.token))
    cookieStore.set(COOKIE_KEYS.USERNAME, JSON.stringify(body.object?.username))
    cookieStore.set(COOKIE_KEYS.COMPANY_NAME, JSON.stringify(body.object?.companyName))

    return Response.json(true);
}