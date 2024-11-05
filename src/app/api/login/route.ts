import { cookies } from "next/headers"
export const POST = async (request: Request) => {
    const body = await request.json()
    const cookieStore = cookies()
    cookieStore.set('token', JSON.stringify(body))
    return Response.json(true);
}