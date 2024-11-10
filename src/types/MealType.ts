export interface MealType {
	name: string;
	description: string;
	note: string;
	mealID: string;
	mealTypeID: number;
	mealTypeName: string;
	timeBegin: string;
	timeEnd: string;
	mealPrice: MealPrice[];
}

export interface MealPrice {
	mealPriceID: string;
	price: number;
}
