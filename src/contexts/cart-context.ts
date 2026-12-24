import { createContext, useContext } from 'react';
import { ICartItem } from '../interfaces/CartInterfaces';
import { CartDish, IDish } from '../interfaces/DishInterfaces';

interface ICartContext {
  items: ICartItem[],
  isOrdering: boolean, // true while we send an order. Don't change the cart until it's done
  addCartItem(dish: CartDish): void,
  removeCartItem(dishId: number): void,
  syncCart(menu: IDish[]): void,
  clearCart(): void,
  placeOrder(): Promise<void> // throws if something went wrong
}

// The cart, shared with the whole app. The code is in CartProvider
export const CartContext = createContext<ICartContext | null>(null);

export const useCartContext = (): ICartContext => {
  const cart = useContext(CartContext);
  if (!cart)
    throw new Error('useCartContext needs a <CartProvider>');
  return cart;
};
