import { beforeEach, expect, test } from 'vitest';
import { cartReducer, loadCart, MAX_DISH_QUANTITY, saveCart } from '../contexts/cartReducer';
import { ICart } from '../interfaces/CartInterfaces';
import { createDish } from './testUtils';

const cart: ICart = { items: [{ dishId: 1, dish_name: 'Dish 1', price: 5, quantity: 2 }, { dishId: 2, dish_name: 'Dish 2', price: 5, quantity: 1 }], orderKey: 'key' };

beforeEach(() => localStorage.clear());

test('removing the last piece removes the dish', () => {
    expect(cartReducer(cart, { type: 'remove', dishId: 2 })).toEqual({ items: [cart.items[0]], orderKey: null });
});

test('a dish cannot go over the limit of the backend', () => {
    const full: ICart = { items: [{ ...cart.items[0], quantity: MAX_DISH_QUANTITY }], orderKey: 'key' };
    expect(cartReducer(full, { type: 'add', dish: createDish(1) })).toBe(full);
});

test('new prices keep the order key, a removed dish does not', () => {
    const repriced = cartReducer(cart, { type: 'sync', dishes: [createDish(1, { price: 9 }), createDish(2)] });
    expect(repriced.items[0].price).toBe(9);
    expect(repriced.orderKey).toBe('key');
    expect(cartReducer(cart, { type: 'sync', dishes: [createDish(1)] })).toEqual({ items: [cart.items[0]], orderKey: null });
});

test('the saved cart is restored, a damaged one is ignored', () => {
    saveCart(cart);
    expect(loadCart()).toEqual(cart);
    for (const damaged of ['{', 'null', '[]', '{"items":[{"dishId":1}]}', '{"items":[{"dishId":1,"dish_name":"a","price":1,"quantity":-5}]}']) {
        localStorage.setItem('cart', damaged);
        expect(loadCart()).toEqual({ items: [], orderKey: null });
    }
});
