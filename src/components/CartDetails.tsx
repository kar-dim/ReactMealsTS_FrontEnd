import { IDish } from '../interfaces/DishInterfaces';
import CartDetailsStyle from '../styles/CartDetails.module.scss';
import { useCartContext } from '../contexts/cart-context';
import { toastShow } from '../other/ToastUtils';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { ApiRoutes } from '../other/PublicSettings';
import { getDishes, HttpError, post } from '../other/utils';

interface CartItemCounter extends IDish {
    count: number;
}

interface IOrderItem {
    dishid: number;
    dish_counter: number;
}

interface IOrderData {
    order: IOrderItem[];
}

interface ICartDetails {
    closeModal(): void;
}

// Returns a frequency list of cart items grouped by dishId
const getCartItemsWithCounts = (items: IDish[]): CartItemCounter[] => {
    const countMap = new Map<number, CartItemCounter>();
    for (const item of items) {
        if (!countMap.has(item.dishId))
            countMap.set(item.dishId, { ...item, count: 1 });
        else
            countMap.get(item.dishId)!.count++;
    }
    return Array.from(countMap.values());
};

const CartDetails = ({ closeModal }: ICartDetails) => {
    const { getAccessTokenSilently } = useAuth0();
    const [showOrderButton, setShowOrderButton] = useState<boolean>(true);
    const [isCheckingMenu, setIsCheckingMenu] = useState<boolean>(true);
    const [menuError, setMenuError] = useState<boolean>(false);
    const { cartItems, addCartItem, removeCartItem, syncCartItems, clearCartItems } = useCartContext();
    const initialCart = useRef(cartItems);

    const cartItemsCountered = useMemo(() => getCartItemsWithCounts(cartItems), [cartItems]);
    const calculatedTotalAmount = useMemo(
        () => cartItems.reduce((sum, item) => sum + item.price, 0).toFixed(2),
        [cartItems]
    );

    useEffect(() => {
        let active = true;
        getDishes({ cache: 'no-store' })
            .then(dishes => {
                if (!active) return;
                const currentDishes = new Map(dishes.map(dish => [dish.dishId, dish]));
                const changed = initialCart.current.some(item => {
                    const current = currentDishes.get(item.dishId);
                    return !current || current.price !== item.price || current.dish_name !== item.dish_name;
                });
                syncCartItems(dishes);
                if (changed)
                    toastShow('Your cart was updated to the current menu.', 'I');
            })
            .catch(error => {
                if (!active) return;
                console.error(error);
                setMenuError(true);
                toastShow('Could not verify current menu prices.', 'E');
            })
            .finally(() => {
                if (active) setIsCheckingMenu(false);
            });
        return () => { active = false; };
    }, [syncCartItems]);

    //order food (POST request)
    const order = async () => {
        const orderData: IOrderData = {
            order: cartItemsCountered.map(c => ({ dishid: c.dishId, dish_counter: c.count }))
        };
        //if empty card don't send request! Also close the modal
        if (orderData.order.length === 0) {
            toastShow('Empty cart!', 'E');
            closeModal();
            return;
        }
        //send http POST request
        try {
            setShowOrderButton(false);
            await post<IOrderData, void>(ApiRoutes.Order, orderData, await getAccessTokenSilently());
            toastShow('Your order is complete! Thanks', 'S');
            clearCartItems();
            closeModal();
        } catch (error) {
            toastShow(error instanceof HttpError && error.status === 400
                ? 'Order rejected. Please review your cart and try again.'
                : 'Could not order!', 'E');
            console.error(error);
        } finally {
            setShowOrderButton(true);
        }
    };

    return (
        <div>
            <ul className={CartDetailsStyle.cart_details_ul}>
                {
                    cartItemsCountered.map((cartItemC: CartItemCounter) => (
                        <li key={cartItemC.dishId}>
                            <div className={CartDetailsStyle.cart_details_item}>
                                <p>{cartItemC.dish_name}</p>
                                <div className={CartDetailsStyle.cart_details_price}>
                                    <div className={CartDetailsStyle.cart_details_price_left}>
                                        <span>$ {cartItemC.price.toFixed(2)}</span>
                                        <div className={CartDetailsStyle.cart_details_counter_box}>
                                            <span>x {cartItemC.count}</span>
                                        </div>
                                    </div>
                                    <div className={CartDetailsStyle.cart_details_price_right}>
                                        <button disabled={isCheckingMenu || menuError} onClick={() => removeCartItem(cartItemC)} className={CartDetailsStyle.cart_details_minus}>-</button>
                                        <button disabled={isCheckingMenu || menuError} onClick={() => addCartItem(cartItemC)} className={CartDetailsStyle.cart_details_plus}>+</button>
                                    </div>
                                </div>
                                <hr />
                            </div>
                        </li>
                    ))
                }
            </ul>

            <div className={CartDetailsStyle.cart_details_main}>
                <h2>Total Amount</h2>
                <div className={CartDetailsStyle.cart_details_main_right}>
                    <h2>$ {calculatedTotalAmount}</h2>
                    {isCheckingMenu && <p>Checking current menu prices...</p>}
                    {menuError && <p>Close and reopen your cart to retry.</p>}
                    <div className={CartDetailsStyle.cart_details_main_right_buttons}>
                        <button onClick={closeModal} className={CartDetailsStyle.cart_details_button_close}>Close</button>
                        <button disabled={!showOrderButton || isCheckingMenu || menuError || cartItems.length === 0} onClick={() => void order()} className={CartDetailsStyle.cart_details_button_order}>Order</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartDetails;
