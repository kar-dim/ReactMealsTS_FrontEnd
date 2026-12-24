import { ReactNode, useEffect, useMemo, useState } from 'react';
import { AppState, Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { Settings } from '../other/PublicSettings';
import { AuthInfoContext } from './auth-info-context';

// This only decides what we show on the screen. The backend does the real check
const hasAdminPermission = (accessToken: string | undefined): boolean =>
    accessToken !== undefined && (jwtDecode<JwtPayload & { permissions?: string[] }>(accessToken).permissions?.includes('admin:admin') ?? false);

// Finds out who the user is, once for the whole app
const AuthInfoProvider = ({ children }: { children: ReactNode }) => {
    const { isAuthenticated, isLoading, user, getAccessTokenSilently } = useAuth0();
    const [permissions, setPermissions] = useState<{ userId: string, isAdmin: boolean } | null>(null);

    const userId = isAuthenticated ? user?.sub : undefined;
    const userName: string | undefined = user?.[`${Settings.auth0_audience}/user_metadata.name`];

    useEffect(() => {
        if (!userId)
            return;
        let active = true;
        getAccessTokenSilently()
            .then(hasAdminPermission)
            .catch(error => {
                console.error('Could not read the permissions of the user', error);
                return false;
            })
            .then(isAdmin => {
                if (active)
                    setPermissions({ userId, isAdmin });
            });
        return () => { active = false; };
    }, [userId, getAccessTokenSilently]);

    const value = useMemo(() => {
        const isResolved = !userId || permissions?.userId === userId;
        return {
            isAuthenticated,
            isLoading: isLoading || !isResolved,
            isAdmin: userId !== undefined && isResolved && permissions?.isAdmin === true,
            userName
        };
    }, [isAuthenticated, isLoading, userId, userName, permissions]);

    return <AuthInfoContext.Provider value={value}>{children}</AuthInfoContext.Provider>;
};

const AuthProvider = ({ children }: { children: ReactNode }) => {
    const navigate = useNavigate();

    // go back to the page where the user clicked Login
    const onRedirectCallback = (appState?: AppState) => navigate(appState?.returnTo ?? '/', { replace: true });

    return (
        <Auth0Provider
            domain={Settings.auth0_domain}
            clientId={Settings.auth0_clientId}
            useRefreshTokens={true}
            useRefreshTokensFallback={true}
            cacheLocation="memory"
            onRedirectCallback={onRedirectCallback}
            authorizationParams={{
                redirect_uri: `${Settings.frontend_url}/`,
                audience: Settings.auth0_audience
            }}
        >
            <AuthInfoProvider>{children}</AuthInfoProvider>
        </Auth0Provider>
    );
};

export default AuthProvider;
