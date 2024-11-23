export interface LoginResponse {
	isOk?: boolean;
	isError?: boolean;
	object?: {
		id: string;
		userID: string;
		accountID: string;
		username: string;
		fullName: string;
		phoneNumber: string;
		email: string;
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
