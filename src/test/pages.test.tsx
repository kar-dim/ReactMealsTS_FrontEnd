import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { auth0, logIn } from './auth0Mock';
import { createDish, failure, json, mockBackend, renderApp, settle } from './testUtils';

vi.mock('@auth0/auth0-react', () => import('./auth0Mock'));

const image = () => new Response('image');
const user = { user_id: 'auth0|1', email: 'nikos@test.gr', name: '', lastName: 'Papas', address: '' };

beforeEach(() => {
    localStorage.clear();
    logIn('user');
    vi.spyOn(console, 'error').mockImplementation(() => { });
    URL.createObjectURL = () => 'blob:image';
});
afterEach(cleanup);

describe('dish images', () => {
    test('appear in a dish info that was opened before they were loaded', async () => {
        let finish = () => { };
        mockBackend({ GetDishes: json([createDish(1, { dish_url: 'late.png' })]), 'late.png': () => new Promise(resolve => { finish = () => resolve(image()); }) });
        renderApp();
        fireEvent.click(await screen.findByText('Dish 1'));
        const getSource = () => screen.getByRole('dialog').querySelector('img')?.getAttribute('src');
        expect(getSource()).not.toBe('blob:image');
        finish();
        await waitFor(() => expect(getSource()).toBe('blob:image'));
    });

    test('do not wait for each other', async () => {
        mockBackend({
            GetDishes: json([createDish(1, { dish_url: 'fast.png' }), createDish(2, { dish_url: 'stuck.png' })]),
            'fast.png': image, 'stuck.png': () => new Promise(() => { })
        });
        renderApp();
        await waitFor(() => expect(screen.getByAltText('Dish 1').getAttribute('src')).toBe('blob:image'));
        expect(screen.getByAltText('Dish 2').getAttribute('src')).not.toBe('blob:image');
    });
});

test('the menu can be loaded again after an error', async () => {
    let isOnline = false;
    mockBackend({ GetDishes: () => isOnline ? json([createDish(1)])() : failure(500, '') });
    renderApp();
    const retry = await screen.findByText('Try again');
    isOnline = true;
    fireEvent.click(retry);
    expect(await screen.findByText('Dish 1')).toBeTruthy();
});

test('a failed login is shown', async () => {
    logIn('nobody');
    auth0.error = new Error('Access was denied');
    mockBackend({ GetDishes: json([]) });
    renderApp();
    expect(await screen.findByText('Login failed. Please try again.')).toBeTruthy();
    expect(screen.queryByText(/Access was denied/)).toBeNull(); // this text came from the url
});

describe('admin page', () => {
    test('is only for admins', async () => {
        const sent = mockBackend({ GetDishes: json([]) });
        renderApp('/admin');
        expect(await screen.findByText('Access denied')).toBeTruthy();
        expect(screen.queryByText('Admin Menu')).toBeNull();
        expect(sent).toHaveLength(0);
    });

    test('lists users with missing details, and sends the completed ones', async () => {
        logIn('admin');
        const sent = mockBackend({ GetDishes: json([]), GetUsers: json([user]), UpdateUser: () => new Response() });
        renderApp('/admin');
        fireEvent.click(await screen.findByText('Edit Users'));
        expect(await screen.findByText('Location: —')).toBeTruthy();

        fireEvent.click(screen.getByLabelText('Edit user nikos@test.gr'));
        const name = screen.getByLabelText('Name') as HTMLInputElement;
        expect(new RegExp(`^(?:${name.pattern})$`).test('   ')).toBe(false); // the browser won't accept just spaces
        fireEvent.change(name, { target: { value: ' Nikos ' } });
        fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Athens' } });
        fireEvent.submit(name.form!);

        expect(await screen.findByText('Location: Athens')).toBeTruthy();
        expect(sent.find(request => request.method === 'PUT')?.body).toEqual({ ...user, name: 'Nikos', address: 'Athens' });
    });

    test('adds a dish with its image', async () => {
        logIn('admin');
        const sent = mockBackend({ GetDishes: json([]), GetUsers: json([]), AddDish: json(7) });
        renderApp('/admin');
        const name = await screen.findByLabelText('Dish name:') as HTMLInputElement;
        fireEvent.change(name, { target: { value: 'Pita' } });
        const image = screen.getByLabelText('Dish Image:');
        Object.assign(image, { files: [new File(['abc'], 'pita.png', { type: 'image/png' })] });
        fireEvent.change(image);
        fireEvent.submit(name.form!);
        await screen.findByText('The dish was added');

        const body = sent.find(request => request.method === 'POST')?.body;
        expect(body).toMatchObject({ dish_name: 'Pita', price: 0.01, dish_image_base64: btoa('abc') });
        expect(sent.filter(request => request.path.includes('GetDishes'))).toHaveLength(2); // we loaded the menu again
    });

    test('explains why a dish was not deleted', async () => {
        logIn('admin');
        mockBackend({ GetDishes: json([createDish(1)]), GetUsers: json([]), DeleteDish: () => failure(409, 'Dish belongs to an existing order') });
        renderApp('/admin');
        fireEvent.click(await screen.findByText('Edit Dishes'));
        fireEvent.click(await screen.findByLabelText('Delete Dish 1'));
        fireEvent.click(screen.getByText('YES'));
        expect(await screen.findByText('Could not delete the dish: Dish belongs to an existing order')).toBeTruthy();
        await settle();
        expect(screen.getByText('Dish 1')).toBeTruthy();
    });
});
