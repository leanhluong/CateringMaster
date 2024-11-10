export interface MealType {
    mealTypeID: string,
    name: string,
    description: string,
    note: string,
    timeBegin: string ,
    timeEnd: string
}

export interface MealTypeResponse {
    mealType?: MealType[]
  }