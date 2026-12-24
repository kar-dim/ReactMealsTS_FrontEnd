import CartDetailsStyle from '../styles/CartDetails.module.scss';
import { useCartContext } from '../contexts/cart-context';
import { isCartOutdated, MAX_DISH_QUANTITY } from '../contexts/cartReducer';
import { LoadStatus } from '../hooks/useList';
import { IDish } from '../interfaces/DishInterfaces';
import { toastShow } from '../other/ToastUtils';
import { useEffect, useEffectEvent, useState } from 'react';
import { getDishes } from '../api/dishes';
import { describeOrderError, hasStatus, showError } from '../api/errors';
import { formatPrice } from '../other/formatPrice';

interface ICartDetails {
    closeModal(): void;
}

const CartDetails = ({ closeModal }: ICartDetails) => {
    const { items, isOrdering, addCartItem, removeCartItem, syncCart, placeOrder } = useCartContext();
    const [menuStatus, setMenuStatus] = useState<LoadStatus>('loading');
    const [menuCheck, setMenuCheck] = useState<number>(0); // add 1 to check the menu again

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const isDisabled = isOrdering || menuStatus !== 'ready';

    // This always sees the latest cart, but the effect below won't run again when the cart changes
    const onMenuLoaded = useEffectEvent((menu: IDish[]) => {
        if (isCartOutdated(items, menu))
            toastShow('Your cart was updated to the current menu.', 'info');
        syncCart(menu);
        setMenuStatus('ready');
    });

    useEffect(() => {
        let active = true;
        setMenuStatus('loading');
        getDishes()
            .then(menu => {
                if (active)
                    onMenuLoaded(menu);
            })
            .catch(error => {
                if (!active) return;
                setMenuStatus('error');
                showError(error, 'Could not verify current menu prices');
            });
        return () => { active = false; };
    }, [menuCheck]);

    const checkMenuAgain = () => setMenuCheck(count => count + 1);

    // order food (POST request)
    const order = async () => {
        try {
            await placeOrder();
            toastShow('Your order is complete! Thanks', 'success');
            closeModal();
        } catch (error) {
            console.error(error);
            toastShow(describeOrderError(error), 'error');
            if (hasStatus(error, 400)) // a dish was probably just removed from the menu
                checkMenuAgain();
        }
    };

    return (
        <div>
            <ul className={CartDetailsStyle.cart_details_ul}>
                {items.map(item => (
                    <li key={item.dishId}>
                        <p>{item.dish_name}</p>
                        <div className={CartDetailsStyle.cart_details_price}>
                            <div className={CartDetailsStyle.cart_details_price_left}>
                                <span>{formatPrice(item.price)}</span>
                                <div className={CartDetailsStyle.cart_details_counter_box}>
                                    <span>x {item.quantity}</span>
                                </div>
                            </div>
                            <div className={CartDetailsStyle.cart_details_price_right}>
                                <button disabled={isDisabled} onClick={() => removeCartItem(item.dishId)} className={CartDetailsStyle.cart_details_minus} aria-label={`Remove one ${item.dish_name}`}>-</button>
                                <button disabled={isDisabled || item.quantity >= MAX_DISH_QUANTITY} onClick={() => addCartItem(item)} className={CartDetailsStyle.cart_details_plus} aria-label={`Add one ${item.dish_name}`}>+</button>
                            </div>
                        </div>
                        <hr />
                    </li>
                ))}
            </ul>

            <div className={CartDetailsStyle.cart_details_main}>
                <h2>Total Amount</h2>
                <div className={CartDetailsStyle.cart_details_main_right}>
                    <h2>{formatPrice(totalAmount)}</h2>
                    {menuStatus === 'loading' && <p>Checking current menu prices...</p>}
                    {menuStatus === 'error' && <p>Could not check the menu prices. <button onClick={checkMenuAgain}>Try again</button></p>}
                    <div className={CartDetailsStyle.cart_details_main_right_buttons}>
                        <button onClick={closeModal} className={CartDetailsStyle.cart_details_button_close}>Close</button>
                        <button disabled={isDisabled || items.length === 0} onClick={() => void order()} className={CartDetailsStyle.cart_details_button_order}>Order</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartDetails;
