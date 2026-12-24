import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { IAuth0User } from '../interfaces/Auth0UserInterface';
import { Settings } from './PublicSettings';
import { isLoggedAsAdmin } from './utils';

export interface AuthInfo {
    isAuthenticated: boolean;
    isLoading: boolean;
    isAdmin: boolean;
    userProfile: IAuth0User | null;
    userId: string | undefined;
    getAccessTokenSilently: ReturnType<typeof useAuth0>['getAccessTokenSilently'];
    loginWithRedirect: ReturnType<typeof useAuth0>['loginWithRedirect'];
    logout: ReturnType<typeof useAuth0>['logout'];
}

export const useAuthInfo = (): AuthInfo => {
    const {
        isAuthenticated,
        isLoading: auth0Loading,
        user,
        getAccessTokenSilently,
        getIdTokenClaims,
        loginWithRedirect,
        logout,
    } = useAuth0();

    const [isAdmin, setIsAdmin] = useState<boolean>(false);
    const [userProfile, setUserProfile] = useState<IAuth0User | null>(null);
    const [isResolving, setIsResolving] = useState<boolean>(true);

    const subject = user?.sub;

    useEffect(() => {
        let active = true;

        if (auth0Loading) {
            return;
        }

        if (!isAuthenticated) {
            setUserProfile(null);
            setIsAdmin(false);
            setIsResolving(false);
            return;
        }

        setIsResolving(true);

        const loadAuthData = async () => {
            try {
                const [token, claims] = await Promise.all([
                    getAccessTokenSilently(),
                    getIdTokenClaims(),
                ]);

                if (!active) return;

                if (token && claims) {
                    setUserProfile({
                        name: claims[`${Settings.auth0_audience}/user_metadata.name`],
                        last_name: claims[`${Settings.auth0_audience}/user_metadata.last_name`],
                        email: claims.email ?? '',
                        address: claims[`${Settings.auth0_audience}/user_metadata.address`],
                    });
                    setIsAdmin(isLoggedAsAdmin(token));
                } else {
                    setUserProfile(null);
                    setIsAdmin(false);
                }
            } catch (err) {
                if (!active) return;
                console.error('Failed to resolve auth tokens/claims', err);
                setUserProfile(null);
                setIsAdmin(false);
            } finally {
                if (active) {
                    setIsResolving(false);
                }
            }
        };

        void loadAuthData();

        return () => {
            active = false;
        };
    }, [isAuthenticated, auth0Loading, subject, getAccessTokenSilently, getIdTokenClaims]);

    return {
        isAuthenticated,
        isLoading: auth0Loading || isResolving,
        isAdmin,
        userProfile,
        userId: subject,
        getAccessTokenSilently,
        loginWithRedirect,
        logout,
    };
};
