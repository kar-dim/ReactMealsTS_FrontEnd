import { useAuth0 } from '@auth0/auth0-react';
import { useLocation } from 'react-router-dom';
import { useCartContext } from '../contexts/cart-context';
import HeaderStyles from '../styles/Header.module.scss';
import { Settings } from '../other/PublicSettings';

const Auth0SignInOffButton = () => {
  const { isAuthenticated, loginWithRedirect, logout } = useAuth0();
  const { clearCart } = useCartContext();
  const { pathname } = useLocation();

  // Logging out empties the cart. If the session just expires, the user keeps it
  const logoutHandler = () => {
    clearCart();
    void logout({ logoutParams: { returnTo: Settings.frontend_url } });
  };

  return isAuthenticated
    ? <button className={HeaderStyles.custom_button} onClick={logoutHandler}>Logout</button>
    : <button className={HeaderStyles.custom_button} onClick={() => void loginWithRedirect({ appState: { returnTo: pathname } })}>Login</button>;
};

export default Auth0SignInOffButton;
