// A dish, the way the server sends it
export interface IDish {
    dishId: number,
    dish_name: string,
    dish_description: string,
    price: number,
    dish_extended_info: string,
    dish_url: string | null // the file name of the image
}

// The cart only needs these
export type CartDish = Pick<IDish, 'dishId' | 'dish_name' | 'price'>;

// What an admin sends to add or edit a dish
export interface IDishToSave {
    dish_name: string,
    dish_description: string,
    price: number,
    dish_extended_info: string,
    dish_image_base64: string | null // null means "keep the old image"
}
