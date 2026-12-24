export interface IOrderedDish {
    dishId: number,
    dish_name: string,
    dish_description: string,
    price: number,
    dish_counter: number
}

export interface IOrder {
    id: number,
    dishes: IOrderedDish[],
    totalCost: number
}

export interface IOrdersPage {
    orders: IOrder[],
    hasMore: boolean
}
