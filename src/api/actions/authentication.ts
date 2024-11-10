"use server"

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const getCookie = async (key: string) => {
    const cookieStore = cookies();
    console.log('aaaa', cookieStore.get(key)?.value.toString())
    return cookieStore.get(key)?.value.toString();
}

export const setCookie = async (key: string, value: string) => {
    const cookieStore = cookies();
    return cookieStore.set(key, value)
}

export const logout = async () => {
    redirect('/login')
}