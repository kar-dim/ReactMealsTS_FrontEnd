import { jwtDecode, JwtPayload } from 'jwt-decode';
import { ApiRoutes, OtherRoutes, Settings } from './PublicSettings';
import { IDish } from '../interfaces/DishInterfaces';

const REQUEST_TIMEOUT_MS = 7000;

export class HttpError extends Error {
    readonly status: number;
    readonly body: string;
    constructor(status: number, body: string) {
        super(`Request failed with status ${status}`);
        this.name = 'HttpError';
        this.status = status;
        this.body = body;
    }
}

export const isLoggedAsAdmin = (jwtToken: string): boolean => {
    try {
        return jwtDecode<JwtPayload & { permissions?: string[] }>(jwtToken).permissions?.includes('admin:admin') ?? false;
    } catch {
        return false;
    }
};

const apiUrl = (route: string) => `${Settings.backend_url}/${route}`;

const request = async <O>(route: string, options: RequestInit = {}, token?: string): Promise<O> => {
    const headers = new Headers(options.headers);
    headers.set('ngrok-skip-browser-warning', 'true');
    if (token)
        headers.set('Authorization', `Bearer ${token}`);
    if (options.body)
        headers.set('Content-Type', 'application/json');

    const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    const signal = options.signal
        ? ('any' in AbortSignal ? AbortSignal.any([options.signal, timeoutSignal]) : options.signal)
        : timeoutSignal;

    const response = await fetch(apiUrl(route), {
        ...options,
        headers,
        signal,
    });
    if (!response.ok)
        throw new HttpError(response.status, await response.text());

    if (response.status === 204)
        return undefined as O;
    const body = await response.text();
    return body ? JSON.parse(body) as O : undefined as O;
};

const authenticatedRequest = <O>(route: string, token: string | undefined, options?: RequestInit): Promise<O> => {
    if (!token)
        throw new Error('An access token is required');
    return request<O>(route, options, token);
};

export const get = <O>(url: string, token: string | undefined): Promise<O> =>
    authenticatedRequest<O>(url, token);

export const post = <I, O>(url: string, obj: I, token: string | undefined): Promise<O> =>
    authenticatedRequest<O>(url, token, { method: 'POST', body: JSON.stringify(obj) });

export const put = <I, O>(url: string, obj: I, token: string | undefined): Promise<O> =>
    authenticatedRequest<O>(url, token, { method: 'PUT', body: JSON.stringify(obj) });

export const del = <O>(url: string, token: string | undefined): Promise<O> =>
    authenticatedRequest<O>(url, token, { method: 'DELETE' });

export const getDishes = (options?: RequestInit): Promise<IDish[]> => request<IDish[]>(ApiRoutes.GetDishes, options);

// Share in-flight image requests as well as completed URLs across components.
// Uses explicit ngrok-skip-browser-warning header required by ngrok tunnels.
const imageUrlCache = new Map<string, Promise<string>>();

export const getDishImageUrl = (dishUrl: string): Promise<string> => {
    const cached = imageUrlCache.get(dishUrl);
    if (cached)
        return cached;

    const pending = (async () => {
        const response = await fetch(apiUrl(`${OtherRoutes.dishImages}/${encodeURIComponent(dishUrl)}`), {
            headers: { 'ngrok-skip-browser-warning': 'true' },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!response.ok)
            throw new HttpError(response.status, await response.text());
        return URL.createObjectURL(await response.blob());
    })();
    imageUrlCache.set(dishUrl, pending);
    pending.catch(() => {
        if (imageUrlCache.get(dishUrl) === pending)
            imageUrlCache.delete(dishUrl);
    });
    return pending;
};
