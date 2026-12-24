import { useAuth0 } from '@auth0/auth0-react';
import HeaderStyles from '../styles/Header.module.scss';
import { Settings } from '../other/PublicSettings';

const Auth0SignInOffButton = (props: { text: string; isLogin: boolean }) => {
  const { loginWithRedirect, logout } = useAuth0();
  return (
    <button className={HeaderStyles.custom_button} onClick=
      {() => props.isLogin ? loginWithRedirect() : logout({ logoutParams: { returnTo: Settings.frontend_url } })}>
      {props.text}
    </button>
  );
};

export default Auth0SignInOffButton;