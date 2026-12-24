import { lazy, Suspense, useCallback, useState } from 'react';
import CartButton from './CartButton';
import HeaderStyles from '../styles/Header.module.scss';
import { useAuthInfo } from '../contexts/auth-info-context';
import { useCartContext } from '../contexts/cart-context';
import Modal from './Modal';
import { toastShow } from '../other/ToastUtils';
import { Link } from 'react-router-dom';
import imgBg from '../media/bg.webp';
import Auth0SignInOffButton from './Auth0SignInOffButton';

const CartDetails = lazy(() => import('./CartDetails'));
const OrderDetails = lazy(() => import('./OrderDetails'));

// The bar at the top of every page
const Header = () => {
    const { isAuthenticated, isAdmin, userName } = useAuthInfo();
    const { items } = useCartContext();
    const [openModal, setOpenModal] = useState<'cart' | 'orders' | null>(null);
    const closeModal = useCallback(() => setOpenModal(null), []);

    const cartItemsCounter = items.reduce((sum, item) => sum + item.quantity, 0);

    // click on the "cart" button
    const clickCartHandler = (): void => {
        if (!isAuthenticated)
            toastShow("Please Login first!", "error");
        else if (cartItemsCounter === 0)
            toastShow('Empty cart!', "error");
        else
            setOpenModal('cart');
    };

    return (
        <>
            {openModal === 'orders' && (
                <Modal title="My orders" closeModal={closeModal}>
                    <Suspense fallback={<div>Loading orders...</div>}>
                        <OrderDetails />
                    </Suspense>
                </Modal>
            )}
            {openModal === 'cart' && (
                <Modal title="Your cart" closeModal={closeModal}>
                    <Suspense fallback={<div>Loading cart...</div>}>
                        <CartDetails closeModal={closeModal} />
                    </Suspense>
                </Modal>
            )}
            <div className={HeaderStyles.header_main}>
                <div>
                    <Link to="/" id={HeaderStyles.header_home}>Jimmys Foodzilla</Link>
                    <Link id={HeaderStyles.header_about_link} className={HeaderStyles.custom_button} to="/about">About</Link>
                    <Auth0SignInOffButton />
                    {isAuthenticated && <button className={HeaderStyles.custom_button} onClick={() => setOpenModal('orders')}>My Orders</button>}
                    {isAuthenticated && !isAdmin && userName && <span id={HeaderStyles.header_user_name}>Welcome back, {userName}!</span>}
                    {isAdmin && <Link id={HeaderStyles.header_admin_link} className={HeaderStyles.custom_button} to="/admin">Admin Menu</Link>}
                </div>
                <CartButton cartItemsCounter={cartItemsCounter} cartButtonClick={clickCartHandler} />
            </div>
            <img src={imgBg} className={HeaderStyles.main_bg} alt="food background" />
            <div className={HeaderStyles.header_text}>
                <h1>Delicious Food, Delivered To You</h1>
                <p>Choose your favorite meal from our broad selection of available meals and enjoy a delicious lunch or dinner at home.</p>
                <p>All our meals are cooked with high-quality ingredients, just-in-time and of course by experienced chefs!</p>
            </div>
        </>
    );
};

export default Header;
