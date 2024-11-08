export interface Customer {
    customerId: string
    companyName: string
    email: string
    phoneNumber: any
    address: any
    representID: string
    headChefID: any
    representFullName: any
    headChefFullName: any
    isActive: boolean
}

export interface CustomerResponse {
    total?: number;
    customers?: Customer[]
}