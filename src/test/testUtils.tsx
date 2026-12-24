import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';
import AuthProvider from '../contexts/AuthProvider';
import { IDish } from '../interfaces/DishInterfaces';

export const createDish = (dishId: number, changes: Partial<IDish> = {}): IDish => ({
    dishId, dish_name: `Dish ${dishId}`, dish_description: 'Tasty', price: 5, dish_extended_info: 'Info', dish_url: null, ...changes
});

export interface SentRequest { method: string, path: string, headers: Record<string, string>, body: unknown }
type Handler = (request: SentRequest) => Response | Promise<Response>;

// A fake backend. The first route it finds in the url gives the answer.
// Returns everything we sent, and the tests can check it later
export const mockBackend = (routes: Record<string, Handler>): SentRequest[] => {
    const sent: SentRequest[] = [];
    vi.stubGlobal('fetch', async (url: string, options: RequestInit = {}) => {
        const request = {
            method: options.method ?? 'GET',
            path: url.replace('http://api.test/', ''),
            headers: options.headers as Record<string, string>,
            body: options.body ? JSON.parse(String(options.body)) as unknown : undefined
        };
        sent.push(request);
        const route = Object.keys(routes).find(key => request.path.includes(key));
        if (!route)
            throw new Error(`No mock for ${request.path}`);
        return routes[route](request);
    });
    return sent;
};

export const json = (data: unknown) => () => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
export const failure = (status: number, message: string) => new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

export const renderApp = (path = '/') => render(
    <MemoryRouter initialEntries={[path]}>
        <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
);

// Waits a bit for the promises to finish
export const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
