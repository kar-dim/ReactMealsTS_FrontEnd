import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { auth0, logIn } from './auth0Mock';
import { createDish, failure, json, mockBackend, renderApp, SentRequest, settle } from './testUtils';

vi.mock('@auth0/auth0-react', () => import('./auth0Mock'));

const menu = [createDish(1), createDish(2, { price: 2.5 })];
const ok = () => new Response();
const getOrders = (sent: SentRequest[]) => sent.filter(request => request.path === 'api/Dishes/Order');
const getKeys = (sent: SentRequest[]) => getOrders(sent).map(request => request.headers['Idempotency-Key']);

const addDish = async (position: number) => fireEvent.click((await screen.findAllByText('+ Add'))[position]);
const openCart = async () => {
    fireEvent.click(await screen.findByLabelText(/Your cart with/));
    await waitFor(() => expect((screen.getByText('Order') as HTMLButtonElement).disabled).toBe(false));
};
const order = async () => { fireEvent.click(screen.getByText('Order')); await settle(); };
const closeCart = () => fireEvent.keyDown(document, { key: 'Escape' });

beforeEach(() => {
    localStorage.clear();
    logIn('user');
    vi.spyOn(console, 'error').mockImplementation(() => { });
});
afterEach(cleanup);

describe('placing an order', () => {
    test('sends the quantities with an order key, then empties the cart', async () => {
        const sent = mockBackend({ GetDishes: json(menu), Order: ok });
        renderApp();
        await addDish(0); await addDish(0); await addDish(1);
        await openCart();
        expect(screen.getByText('$ 12.50')).toBeTruthy();
        await order();

        expect(getOrders(sent)[0].body).toEqual({ order: [{ dishId: 1, dish_counter: 2 }, { dishId: 2, dish_counter: 1 }] });
        expect(getKeys(sent)[0]).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
        expect(screen.getByLabelText('Your cart with 0 items')).toBeTruthy();
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    test('closing and reopening the cart cannot send it twice', async () => {
        const sent = mockBackend({ GetDishes: json(menu), Order: () => new Promise(() => { }) });
        renderApp();
        await addDish(0); await openCart(); await order();
        closeCart();
        fireEvent.click(screen.getByLabelText(/Your cart with/));
        await settle();

        const button = screen.getByText('Order') as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        fireEvent.click(button);
        expect(getOrders(sent)).toHaveLength(1);
        for (const add of screen.getAllByText('+ Add'))
            expect((add as HTMLButtonElement).disabled).toBe(true);
    });

    test('a retry uses the same key, also after a page reload', async () => {
        const sent = mockBackend({ GetDishes: json(menu), Order: () => { throw new DOMException('Too slow', 'TimeoutError'); } });
        const { unmount } = renderApp();
        await addDish(0); await openCart(); await order();
        expect(await screen.findByText(/could not confirm your order.*will not be placed twice/)).toBeTruthy();
        await order();
        unmount();
        renderApp();
        await openCart(); await order();

        expect(getKeys(sent)).toHaveLength(3);
        expect(new Set(getKeys(sent)).size).toBe(1);
    });

    test('a changed cart gets a new key', async () => {
        const sent = mockBackend({ GetDishes: json(menu), Order: () => failure(500, '') });
        renderApp();
        await addDish(0); await openCart(); await order();
        fireEvent.click(screen.getByLabelText('Add one Dish 1'));
        await order();
        expect(new Set(getKeys(sent)).size).toBe(2);
    });

    test('a new order after a successful one gets a new key', async () => {
        const sent = mockBackend({ GetDishes: json(menu), Order: ok });
        renderApp();
        for (let i = 0; i < 2; i++) {
            await addDish(0); await openCart(); await order();
        }
        expect(new Set(getKeys(sent)).size).toBe(2);
    });

    test('a key that belongs to another order (409) is replaced', async () => {
        const sent = mockBackend({ GetDishes: json(menu), Order: () => failure(409, 'This order key was already used for a different order') });
        renderApp();
        await addDish(0); await openCart(); await order();
        expect(await screen.findByText(/earlier version of this cart was already ordered/)).toBeTruthy();
        await order();
        expect(new Set(getKeys(sent)).size).toBe(2);
    });

    test.each([
        [429, '', /Too many requests. Please wait a minute/],
        [403, '', /account does not have access any more/],
        [400, 'You can order up to 100 of each dish', /You can order up to 100 of each dish/],
    ])('explains the status %i and keeps the cart', async (status, message, expected) => {
        mockBackend({ GetDishes: json(menu), Order: () => failure(status, message) });
        renderApp();
        await addDish(0); await openCart(); await order();
        expect(await screen.findByText(expected)).toBeTruthy();
        expect(screen.getByLabelText('Your cart with 1 items')).toBeTruthy();
    });

    test('an expired session leads to the login page and keeps the cart', async () => {
        mockBackend({ GetDishes: json(menu), Order: ok });
        renderApp();
        await addDish(0); await openCart();
        auth0.getAccessTokenSilently.mockRejectedValue(Object.assign(new Error('Login required'), { error: 'login_required' }));
        await order();
        expect(auth0.loginWithRedirect).toHaveBeenCalledWith({ appState: { returnTo: window.location.pathname } });
        expect(screen.getByLabelText('Your cart with 1 items')).toBeTruthy();
    });
});

describe('the cart', () => {
    test('follows the current menu', async () => {
        let current = menu;
        mockBackend({ GetDishes: () => json(current)() });
        renderApp();
        await addDish(0); await addDish(1);
        current = [createDish(1, { price: 7 })];
        await openCart();
        expect(screen.getByText(/cart was updated to the current menu/)).toBeTruthy();
        expect(screen.getAllByText('$ 7.00')).toHaveLength(2); // the dish and the total
    });

    test('is kept when the session is lost, and emptied by the logout button', async () => {
        mockBackend({ GetDishes: json(menu) });
        const { unmount } = renderApp();
        await addDish(0);
        unmount();

        logIn('nobody');
        const loggedOut = renderApp();
        expect(await screen.findByLabelText('Your cart with 1 items')).toBeTruthy();
        loggedOut.unmount();

        logIn('user');
        renderApp();
        fireEvent.click(await screen.findByText('Logout'));
        expect(screen.getByLabelText('Your cart with 0 items')).toBeTruthy();
        expect(localStorage.getItem('cart')).toBe('{"items":[],"orderKey":null}');
    });
});

test('older orders are loaded in pages', async () => {
    const createOrder = (id: number) => ({ id, totalCost: 5, dishes: [{ ...createDish(1), dish_counter: 1 }] });
    const sent = mockBackend({
        GetDishes: json(menu),
        'page=1&': json({ orders: [createOrder(3), createOrder(2)], hasMore: true }),
        'page=2&': json({ orders: [createOrder(2), createOrder(1)], hasMore: false }), // order 2 moved to this page
    });
    renderApp();
    fireEvent.click(await screen.findByText('My Orders'));
    fireEvent.click(await screen.findByText('Show older orders'));
    await screen.findByText('Order ID #1');
    expect(screen.getAllByText(/Order ID/).map(title => title.textContent)).toEqual(['Order ID #3', 'Order ID #2', 'Order ID #1']);
    expect(screen.queryByText('Show older orders')).toBeNull();
    expect(sent.filter(request => request.path.includes('GetUserOrders'))).toHaveLength(2);
});
