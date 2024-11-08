export interface LoginResponse {
    isOk?: boolean;
    isError?: boolean;
    object?: {
        fullName?: string;
        username?: string;
        email?: string;
        token?: string;
        expiredDate?: string;
        companyName?: string;
    }
}