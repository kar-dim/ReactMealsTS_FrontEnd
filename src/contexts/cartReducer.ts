import { ICart, ICartItem } from '../interfaces/CartInterfaces';
import { CartDish, IDish } from '../interfaces/DishInterfaces';

export const MAX_DISH_QUANTITY = 100; // the backend doesn't accept more of the same dish

const STORAGE_KEY = 'cart';
const emptyCart: ICart = { items: [], orderKey: null };

export type CartAction =
    | { type: 'add'; dish: CartDish }
    | { type: 'remove'; dishId: number }
    | { type: 'sync'; dishes: IDish[] }
    | { type: 'setOrderKey'; orderKey: string | null }
    | { type: 'clear' };

// If the dishes or the quantities change, it's a new order and it needs a new key
export const cartReducer = (cart: ICart, action: CartAction): ICart => {
    switch (action.type) {
        case 'add': {
            const { dishId, dish_name, price } = action.dish;
            const current = cart.items.find(item => item.dishId === dishId);
            if (current && current.quantity >= MAX_DISH_QUANTITY)
                return cart;
            const items = current
                ? cart.items.map(item => item === current ? { ...item, quantity: item.quantity + 1 } : item)
                : [...cart.items, { dishId, dish_name, price, quantity: 1 }].sort((a, b) => a.dishId - b.dishId);
            return { items, orderKey: null };
        }
        case 'remove':
            return {
                items: cart.items
                    .map(item => item.dishId === action.dishId ? { ...item, quantity: item.quantity - 1 } : item)
                    .filter(item => item.quantity > 0),
                orderKey: null
            };
        case 'sync': {
            const menu = new Map(action.dishes.map(dish => [dish.dishId, dish]));
            const items = cart.items.flatMap(item => {
                const dish = menu.get(item.dishId);
                return dish ? [{ ...item, dish_name: dish.dish_name, price: dish.price }] : [];
            });
            // With a new price it's still the same order. With a missing dish it's not
            return { items, orderKey: items.length === cart.items.length ? cart.orderKey : null };
        }
        case 'setOrderKey':
            return { ...cart, orderKey: action.orderKey };
        case 'clear':
            return emptyCart;
    }
};

// Did any of our dishes change or disappear from the menu?
export const isCartOutdated = (items: ICartItem[], dishes: IDish[]): boolean =>
    items.some(item => !dishes.some(dish =>
        dish.dishId === item.dishId && dish.price === item.price && dish.dish_name === item.dish_name));

const isCartItem = (value: unknown): value is ICartItem => {
    const item = value as Partial<ICartItem> | null;
    return typeof item === 'object' && item !== null &&
        Number.isInteger(item.dishId) &&
        typeof item.dish_name === 'string' &&
        typeof item.price === 'number' && item.price >= 0 &&
        Number.isInteger(item.quantity) && item.quantity! > 0 && item.quantity! <= MAX_DISH_QUANTITY;
};

export const loadCart = (): ICart => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<ICart> | null;
        if (!Array.isArray(saved?.items) || !saved.items.every(isCartItem))
            return emptyCart;
        return { items: saved.items, orderKey: typeof saved.orderKey === 'string' ? saved.orderKey : null };
    } catch {
        return emptyCart;
    }
};

export const saveCart = (cart: ICart) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
        // The browser storage is full or turned off. The cart still works until you refresh
    }
};
