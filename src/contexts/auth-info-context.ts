import { createContext, useContext } from 'react';

interface IAuthInfo {
    isAuthenticated: boolean;
    isLoading: boolean; // true while we find out who the user is
    isAdmin: boolean;
    userName: string | undefined;
}

export const AuthInfoContext = createContext<IAuthInfo | null>(null);

export const useAuthInfo = (): IAuthInfo => {
    const authInfo = useContext(AuthInfoContext);
    if (!authInfo)
        throw new Error('useAuthInfo needs an <AuthProvider>');
    return authInfo;
};
