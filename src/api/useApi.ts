import { useMemo } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { ICartItem } from '../interfaces/CartInterfaces';
import { IDishToSave } from '../interfaces/DishInterfaces';
import { IOrdersPage } from '../interfaces/OrderInterfaces';
import { IUser } from '../interfaces/UserInterface';
import { ApiRoutes } from '../other/PublicSettings';
import { hasStatus, isLoginRequired } from './errors';
import { requestJson, RequestOptions } from './http';

const ORDER_TIMEOUT_MS = 30_000;
const IMAGE_UPLOAD_TIMEOUT_MS = 120_000; // big images need time on a slow connection
const ORDERS_PER_PAGE = 20;

// All the calls that need a logged in user.
// useMemo keeps the same object between renders, because some effects depend on it
export const useApi = () => {
    const { getAccessTokenSilently, loginWithRedirect } = useAuth0();

    return useMemo(() => {
        const getToken = async (): Promise<string> => {
            try {
                const token = await getAccessTokenSilently();
                if (!token)
                    throw new Error('Auth0 did not return an access token');
                return token;
            } catch (error) {
                if (isLoginRequired(error))
                    await loginWithRedirect({ appState: { returnTo: window.location.pathname } });
                throw error;
            }
        };

        const request = async <T = void>(path: string, options?: RequestOptions): Promise<T> =>
            requestJson<T>(path, { ...options, token: await getToken() });

        return {
            // if we send the same key again, the backend won't save a second order
            placeOrder: (items: ICartItem[], orderKey: string) => request(ApiRoutes.Order, {
                method: 'POST',
                headers: { 'Idempotency-Key': orderKey },
                body: { order: items.map(({ dishId, quantity }) => ({ dishId, dish_counter: quantity })) },
                timeoutMs: ORDER_TIMEOUT_MS,
            }),

            getUserOrders: (page: number) =>
                request<IOrdersPage>(`${ApiRoutes.GetUserOrders}?page=${page}&pageSize=${ORDERS_PER_PAGE}`),

            addDish: (dish: IDishToSave) =>
                request<number>(ApiRoutes.AddDish, { method: 'POST', body: dish, timeoutMs: IMAGE_UPLOAD_TIMEOUT_MS }),

            updateDish: (dishId: number, dish: IDishToSave) =>
                request(ApiRoutes.UpdateDish, { method: 'PUT', body: { dishId, ...dish }, timeoutMs: IMAGE_UPLOAD_TIMEOUT_MS }),

            deleteDish: async (dishId: number) => {
                try {
                    await request(`${ApiRoutes.DeleteDish}/${dishId}`, { method: 'DELETE' });
                } catch (error) {
                    // Already deleted? Great, nothing to do.
                    // But a 404 without a message is not from our backend (ngrok is probably offline)
                    if (!hasStatus(error, 404) || !error.serverMessage)
                        throw error;
                }
            },

            getUsers: () => request<IUser[]>(ApiRoutes.GetUsers),

            updateUser: (user: IUser) => request(ApiRoutes.UpdateUser, { method: 'PUT', body: user }),

            deleteUser: (userId: string) => request(`${ApiRoutes.DeleteUser}/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
        };
    }, [getAccessTokenSilently, loginWithRedirect]);
};
