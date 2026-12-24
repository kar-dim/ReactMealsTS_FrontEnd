import { lazy, Suspense, useEffect, useState } from 'react';
import CartButton from './CartButton';
import HeaderStyles from '../styles/Header.module.scss';
import { useCartContext } from '../contexts/cart-context';
import Modal from './Modal';
import { toastShow } from '../other/ToastUtils';
import { Link } from 'react-router-dom';
import imgBg from '../media/bg.webp';
import Auth0SignInOffButton from './Auth0SignInOffButton';
import { useAuthInfo } from '../other/useAuthInfo';

const CartDetails = lazy(() => import('./CartDetails'));
const OrderDetails = lazy(() => import('./OrderDetails'));

//renders the top header bar
const Header = () => {
    const { isAuthenticated, isLoading, isAdmin, userProfile } = useAuthInfo();
    const { cartItems, clearCartItems } = useCartContext();
    const [showCartModal, setShowCartModal] = useState<boolean>(false); //new order modal
    const [showMyOrdersModal, setShowMyOrdersModal] = useState<boolean>(false); //user (completed) orders modal

    // Clear cart if user logs out
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            clearCartItems();
        }
    }, [isLoading, isAuthenticated, clearCartItems]);

    //click on the "cart" button
    const clickCartHandler = (): void => {
        if (!isAuthenticated) {
            toastShow("Please Login first!", "E");
            return;
        }
        if (cartItems !== null && cartItems.length > 0) {
            setShowCartModal(true);
            return;
        }
        toastShow('Empty cart!', "E");
    };

    const isAuthenticatedUser = isAuthenticated && userProfile !== null && userProfile.name !== undefined;

    return (
        <>
            {showMyOrdersModal && (
                <Modal showModal={showMyOrdersModal} closeModal={() => setShowMyOrdersModal(false)}>
                    <Suspense fallback={<div>Loading orders...</div>}>
                        <OrderDetails closeModal={() => setShowMyOrdersModal(false)} />
                    </Suspense>
                </Modal>
            )}
            {showCartModal && (
                <Modal showModal={showCartModal} closeModal={() => setShowCartModal(false)}>
                    <Suspense fallback={<div>Loading cart...</div>}>
                        <CartDetails closeModal={() => setShowCartModal(false)} />
                    </Suspense>
                </Modal>
            )}
            <div className={HeaderStyles.header_main}>
                <div>
                    <Link to="/" id={HeaderStyles.header_home}>Jimmys Foodzilla</Link>
                    <Link id={HeaderStyles.header_about_link} className={HeaderStyles.custom_button} to="/about">About</Link>
                    <Auth0SignInOffButton text={isAuthenticated ? "Logout" : "Login"} isLogin={!isAuthenticated} />
                    {isAuthenticatedUser && <button className={HeaderStyles.custom_button} onClick={() => setShowMyOrdersModal(true)}>My Orders</button>}
                    {isAuthenticatedUser && !isAdmin && <span id={HeaderStyles.header_user_name}>Welcome back, {userProfile.name}!</span>}
                    {isAuthenticatedUser && isAdmin && <Link id={HeaderStyles.header_admin_link} className={HeaderStyles.custom_button} to="/admin">Admin Menu</Link>}
                </div>
                <CartButton cartItemsCounter={cartItems.length} cartButtonClick={clickCartHandler} />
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
