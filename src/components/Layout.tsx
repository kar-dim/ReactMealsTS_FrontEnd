import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Auth0LoadingPage from './Auth0LoadingPage';
import ErrorBoundary from './ErrorBoundary';
import Header from './Header';

// The header stays here while the page below it changes.
// The key gives every page a fresh start, even if the last one crashed
const Layout = () => {
    const { pathname } = useLocation();
    return (
        <>
            <Header />
            <ErrorBoundary key={pathname}>
                <Suspense fallback={<Auth0LoadingPage />}>
                    <Outlet />
                </Suspense>
            </ErrorBoundary>
        </>
    );
};

export default Layout;
