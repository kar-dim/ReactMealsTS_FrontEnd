//information about a Dish, data returned from the server
export interface IDish {
    dishId: number,
    dish_name: string,
    dish_description: string,
    price: number,
    dish_extended_info: string,
    dish_url: string | null
};

export interface IDishWithCounter extends IDish {
    dish_counter: number
}

//used to show main page dishes
export interface IDishWithImageURLEncoded extends IDish {
    imageUrl: string | null;
};

//a newly created dish, sent from an administrator who can edit the apps dishes, it is sent to the backend API
export interface IDishToAdd {
    dish_name: string,
    dish_description: string,
    price: number,
    dish_extended_info: string,
    dish_image_base64: string | null
};

//a dish interface used on HTTP PUT request
export interface IDishToPut extends IDishToAdd {
    dishId: number
};

//helper converter functions
//images are loaded separately (by dish_url), so the payload starts without an inline image
export const createDishToPut = (dish: IDish, imageBase64: string | null = null): IDishToPut => ({
    dishId: dish.dishId,
    price: dish.price,
    dish_name: dish.dish_name,
    dish_description: dish.dish_description,
    dish_extended_info: dish.dish_extended_info,
    dish_image_base64: imageBase64
});

const getDishBaseFromForm = (form: HTMLFormElement, imageBase64: string | null): IDishToAdd => {
    const formData = new FormData(form);
    return {
        dish_name: String(formData.get('dish_name') ?? '').trim(),
        price: parseFloat(String(formData.get('dish_price') ?? '0')) || 0,
        dish_description: String(formData.get('dish_description') ?? '').trim(),
        dish_extended_info: String(formData.get('dish_extended_description') ?? '').trim(),
        dish_image_base64: imageBase64
    };
};

export const createDishToAddFromForm = (form: HTMLFormElement, imageBase64: string | null): IDishToAdd =>
    getDishBaseFromForm(form, imageBase64);

export const createDishToPutFromForm = (form: HTMLFormElement, imageBase64: string | null, dishId: number): IDishToPut => {
    return { dishId, ...getDishBaseFromForm(form, imageBase64) };
};

export const createDishToPutFromAdd = (dishToSend: IDishToAdd, id: number): IDishToPut => ({
    dishId: id,
    ...dishToSend
});