import { ReactNode, useEffect, useMemo, useReducer, useState } from 'react';
import { hasStatus } from '../api/errors';
import { useApi } from '../api/useApi';
import { CartDish, IDish } from '../interfaces/DishInterfaces';
import { CartContext } from './cart-context';
import { cartReducer, loadCart, saveCart } from './cartReducer';

// Keeps the cart and sends the orders.
// We don't do this in the cart modal, because it forgets everything when it closes
// and you could order the same cart twice
const CartProvider = ({ children }: { children: ReactNode }) => {
    const api = useApi();
    const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart);
    const [isOrdering, setIsOrdering] = useState<boolean>(false);

    // We save the order key too. You can refresh the page and safely try the same order again
    useEffect(() => saveCart(cart), [cart]);

    const value = useMemo(() => ({
        items: cart.items,
        isOrdering,
        addCartItem: (dish: CartDish) => dispatch({ type: 'add', dish }),
        removeCartItem: (dishId: number) => dispatch({ type: 'remove', dishId }),
        syncCart: (dishes: IDish[]) => dispatch({ type: 'sync', dishes }),
        clearCart: () => dispatch({ type: 'clear' }),
        placeOrder: async () => {
            const orderKey = cart.orderKey ?? crypto.randomUUID();
            dispatch({ type: 'setOrderKey', orderKey });
            setIsOrdering(true);
            try {
                await api.placeOrder(cart.items, orderKey);
                dispatch({ type: 'clear' });
            } catch (error) {
                if (hasStatus(error, 409)) // this key is taken, get a new one next time
                    dispatch({ type: 'setOrderKey', orderKey: null });
                throw error;
            } finally {
                setIsOrdering(false);
            }
        }
    }), [api, cart, isOrdering]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartProvider;
