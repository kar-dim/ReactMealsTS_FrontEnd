export interface ICartItem {
    dishId: number,
    dish_name: string,
    price: number,
    quantity: number
}

export interface ICart {
    items: ICartItem[],
    // We send this with the order and the backend won't save it twice. It's null until you press Order
    orderKey: string | null
}
