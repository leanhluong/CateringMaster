export interface LoginResponse {
	isOk?: boolean;
	isError?: boolean;
	object?: {
		id: string;
		userID: string;
		customerID: string;
		avatar: string;
		fullName: string;
		phoneNumber: string;
		email: string;
		address: string;
		isRememberPassword: boolean;
		token: string;
		expiredDate: string;
		createDate: string;
		timeUpdateExpiredDateToDB: string;
		ipAddress: string;
		accountType: number;
		roleType: number;
	};
}
