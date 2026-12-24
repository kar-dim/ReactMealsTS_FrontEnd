import { ReactNode } from 'react';
import { vi } from 'vitest';

// A fake Auth0 for the tests.
// Don't import anything from the app in here, because the app imports this file

// This is what useAuth0() gives back. Change it before you render the app
export const auth0 = {
    isAuthenticated: true,
    isLoading: false,
    error: undefined as Error | undefined,
    user: { sub: 'auth0|me', 'https://jimmys/api/user_metadata.name': 'Maria' },
    getAccessTokenSilently: vi.fn<() => Promise<string>>(),
    loginWithRedirect: vi.fn(async () => { }),
    logout: vi.fn(async () => { }),
};

const createToken = (permissions: string[]) => `${btoa('{}')}.${btoa(JSON.stringify({ permissions }))}.signature`;

export const logIn = (role: 'nobody' | 'user' | 'admin') => {
    auth0.isAuthenticated = role !== 'nobody';
    auth0.error = undefined;
    auth0.getAccessTokenSilently.mockReset().mockResolvedValue(createToken(role === 'admin' ? ['admin:admin'] : []));
};

export const useAuth0 = () => auth0;
export const Auth0Provider = ({ children }: { children: ReactNode }) => children;
