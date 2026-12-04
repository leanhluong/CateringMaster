export type ResponseData<T> = {
    object: T;
    isError?: boolean;
    isOk?: boolean
};