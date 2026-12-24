import { Routes, Route } from "react-router-dom";
import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer } from 'react';
import { CartContext } from './contexts/cart-context';
import { IDish } from './interfaces/DishInterfaces';
import { ToastContainer } from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
import { useAuth0 } from "@auth0/auth0-react";
import Auth0LoadingPage from "./components/Auth0LoadingPage";
import RouteErrorPage from './other/RouteError';
import { useAuthInfo } from './other/useAuthInfo';

const Home = lazy(() => import('./components/Home'));
const About = lazy(() => import('./components/About'));
const AdminMenu = lazy(() => import('./components/AdminMenu'));

const AdminRoute = () => {
  const { isAuthenticated, isLoading, isAdmin } = useAuthInfo();

  if (isLoading)
    return <Auth0LoadingPage />;
  if (!isAuthenticated || !isAdmin)
    return <RouteErrorPage title="Access denied" errorText="Admin access is required." />;
  return <AdminMenu />;
};

const compareDishFn = (a: IDish, b: IDish) => a.dishId - b.dishId;

const loadCart = (): IDish[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('cartItems') ?? '[]');
    if (!Array.isArray(value))
      return [];
    return value.filter((item): item is IDish =>
      item !== null && typeof item === 'object' &&
      Number.isInteger(item.dishId) &&
      typeof item.dish_name === 'string' &&
      typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0
    );
  } catch {
    return [];
  }
};

type CartAction =
  | { type: 'add'; dish: IDish }
  | { type: 'remove'; dish: IDish }
  | { type: 'sync'; dishes: IDish[] }
  | { type: 'clear' };

const cartReducer = (state: IDish[], action: CartAction): IDish[] => {
  switch (action.type) {
    case 'add':
      return [...state, action.dish].sort(compareDishFn);
    case 'remove': {
      const index = state.findIndex(dish => dish.dishId === action.dish.dishId);
      if (index === -1)
        return state;
      const next = [...state];
      next.splice(index, 1);
      return next;
    }
    case 'sync': {
      const currentDishes = new Map(action.dishes.map(dish => [dish.dishId, dish]));
      return state.flatMap(item => {
        const currentDish = currentDishes.get(item.dishId);
        return currentDish ? [currentDish] : [];
      });
    }
    case 'clear':
      return state.length === 0 ? state : [];
  }
};

const App = () => {
  const { isLoading } = useAuth0();
  //initial state read from localStorage once (lazy initializer)
  const [cartItems, dispatch] = useReducer(cartReducer, undefined, loadCart);

  //keep localStorage in sync with the cart state
  useEffect(() => {
    try {
      localStorage.setItem('cartItems', JSON.stringify(cartItems));
    } catch {
      // Storage may be disabled or full. The in-memory cart still works.
    }
  }, [cartItems]);

  //stable action identities so consumers can safely list them in effect dependency arrays without re-running on every cart change
  const addCartItem = useCallback((dish: IDish) => dispatch({ type: 'add', dish }), []);
  const removeCartItem = useCallback((dish: IDish) => dispatch({ type: 'remove', dish }), []);
  const syncCartItems = useCallback((dishes: IDish[]) => dispatch({ type: 'sync', dishes }), []);
  const clearCartItems = useCallback(() => dispatch({ type: 'clear' }), []);

  //memoized! so consumers only re render when the cart actually changes
  const cartValue = useMemo(() => ({
    cartItems,
    addCartItem,
    removeCartItem,
    syncCartItems,
    clearCartItems,
  }), [cartItems, addCartItem, removeCartItem, syncCartItems, clearCartItems]);

  if (isLoading)
    return (<Auth0LoadingPage />);

  return (
    <CartContext.Provider value={cartValue}>
      <ToastContainer position="top-right" autoClose={5000} hideProgressBar newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover={false} theme="dark" />
      <Suspense fallback={<Auth0LoadingPage />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="admin" element={<AdminRoute />} />
          <Route path="*" element={<RouteErrorPage errorText="PAGE NOT FOUND" errorDescription="The page you requested could not be found." />} />
        </Routes>
      </Suspense>
    </CartContext.Provider>
  )
}

export default App;
