import {  ENDPOINTS} from "../constants"

export const login = async (body : any) => {
    console.log(process.env.NEXT_PUBLIC_API_URL)
    return await fetch(`${process.env.NEXT_PUBLIC_API_URL}${ENDPOINTS.LOGIN}`, {method:'POST',body: JSON.stringify(body) , headers:{'Content-Type' : 'application/json'}}).then(resp => resp.json())
}