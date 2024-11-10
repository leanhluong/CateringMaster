export interface Customer {
	contractID: string;
	contractCode: string;
	customerID: string;
	companyName: string;
	representName: string;
	taxcode: any;
	address: any;
	email: string;
	phoneNumber: string;
	contractStatus: number;
	menuID: string;
	foodList: string[];
}

export interface CustomerResponse {
	total?: number;
	customers?: Customer[];
}
