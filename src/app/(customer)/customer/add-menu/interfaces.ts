export interface CustomerInforInterface {
    customerId: string,
    companyName: string,
    customerCode: string,
    email: string,
    phoneNumber: string,
    address: string,
    taxcode: string,
    representID: string,
    headChefID: string,
    representFullName: string,
    headChefFullName: string,
    isActive: boolean,
    contractStatus?: number,
    contractID?: string
}

export interface MenuItemInterface {
    dishCategoryID: string,
    dishCategoryName: string,
    listDish?: {
        dishID: string,
        name: string
    }[]
}

export interface DataMenuInterface {
    dishCategoryID: string,
    dishID: string
}