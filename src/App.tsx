import { lazy, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Routes, Route, useNavigate } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import { useAuth0 } from "@auth0/auth0-react";
import Auth0LoadingPage from "./components/Auth0LoadingPage";
import Layout from './components/Layout';
import MainContent from './components/MainContent';
import CartProvider from './contexts/CartProvider';
import { useAuthInfo } from './contexts/auth-info-context';
import RouteErrorPage from './other/RouteError';
import { toastShow } from './other/ToastUtils';

const About = lazy(() => import('./components/About'));
const AdminMenu = lazy(() => import('./components/AdminMenu'));

const AdminRoute = () => {
  const { isLoading, isAdmin } = useAuthInfo();

  if (isLoading)
    return <Auth0LoadingPage />;
  if (!isAdmin)
    return <RouteErrorPage title="Access denied" errorText="Admin access is required." errorDescription="Please log in with an admin account." />;
  return <AdminMenu />;
};

const App = () => {
  const { isLoading, error } = useAuth0();
  const navigate = useNavigate();

  // When a login fails, Auth0 puts the error in the url. We don't show that text, because anyone can write a url.
  // Then we clean the url, or we would see the message again after a refresh
  useEffect(() => {
    if (!error)
      return;
    console.error(error);
    toastShow('Login failed. Please try again.', 'error');
    navigate(window.location.pathname, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navigate changes with the url and we don't want to see the toast twice
  }, [error]);

  return (
    <CartProvider>
      {/* This lives outside of #root, because an open modal freezes everything in there */}
      {createPortal(<ToastContainer hideProgressBar closeOnClick draggable pauseOnHover={false} theme="dark" />, document.body)}
      {isLoading ? <Auth0LoadingPage /> : (
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<MainContent />} />
            <Route path="about" element={<About />} />
            <Route path="admin" element={<AdminRoute />} />
            <Route path="*" element={<RouteErrorPage errorText="PAGE NOT FOUND" errorDescription="The page you requested could not be found." />} />
          </Route>
        </Routes>
      )}
    </CartProvider>
  )
}

export default App;
