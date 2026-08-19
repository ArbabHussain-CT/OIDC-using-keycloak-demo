import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import type Keycloak from 'keycloak-js';
import type { AuthenticatedUser } from '@corporate-sso/shared-types';
import type { AuthContextType, KeycloakAuthProviderProps } from './types.js';
import { createKeycloakClient } from './keycloak.js';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const KeycloakAuthProvider: React.FC<KeycloakAuthProviderProps> = ({
  children,
  config,
  keycloak: customKeycloak,
  onAuthSuccess,
  onAuthError,
}) => {
  const clientWrapperRef = useRef<{ keycloak: Keycloak; initKeycloak: () => Promise<boolean> } | null>(null);

  if (!clientWrapperRef.current) {
    if (customKeycloak) {
      clientWrapperRef.current = {
        keycloak: customKeycloak,
        initKeycloak: () => customKeycloak.init({ onLoad: 'check-sso', pkceMethod: 'S256', checkLoginIframe: false }).then(Boolean),
      };
    } else if (config) {
      clientWrapperRef.current = createKeycloakClient(config);
    } else {
      throw new Error('KeycloakAuthProvider requires either a `config` object or an initialized `keycloak` instance.');
    }
  }

  const { keycloak, initKeycloak } = clientWrapperRef.current;

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);

  const updateUserState = (authenticated: boolean) => {
    setIsAuthenticated(authenticated);
    if (authenticated && keycloak.tokenParsed) {
      setToken(keycloak.token || null);
      const parsed = keycloak.tokenParsed as Record<string, unknown>;
      const realmAccess = parsed.realm_access as { roles?: string[] } | undefined;
      const resourceAccess = parsed.resource_access as Record<string, { roles?: string[] }> | undefined;

      const realmRoles = realmAccess?.roles || [];
      const clientRoles: string[] = [];

      if (resourceAccess) {
        for (const clientKey of Object.keys(resourceAccess)) {
          const clientSpecificRoles = resourceAccess[clientKey]?.roles || [];
          for (const role of clientSpecificRoles) {
            clientRoles.push(`${clientKey}:${role}`);
          }
        }
      }

      const allRoles = Array.from(new Set([...realmRoles, ...clientRoles]));

      const authUser: AuthenticatedUser = {
        id: (parsed.sub as string) || '',
        username: (parsed.preferred_username as string) || (parsed.sub as string) || '',
        email: parsed.email as string | undefined,
        name: parsed.name as string | undefined,
        roles: allRoles,
        realmRoles,
        clientRoles,
      };

      setUser(authUser);

      if (parsed.exp && typeof parsed.exp === 'number') {
        setSecondsRemaining(Math.max(0, Math.round(parsed.exp - Date.now() / 1000)));
      }

      if (onAuthSuccess) {
        onAuthSuccess(authUser);
      }
    } else {
      setUser(null);
      setToken(null);
      setSecondsRemaining(0);
    }
  };

  useEffect(() => {
    let isMounted = true;

    initKeycloak()
      .then((authenticated) => {
        if (isMounted) {
          updateUserState(authenticated);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setIsAuthenticated(false);
          setIsLoading(false);
          if (onAuthError) {
            onAuthError(err);
          }
        }
      });

    keycloak.onAuthRefreshSuccess = () => {
      if (isMounted && keycloak.token) {
        setToken(keycloak.token);
        updateUserState(true);
      }
    };

    keycloak.onAuthLogout = () => {
      if (isMounted) {
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
        setSecondsRemaining(0);
      }
    };

    return () => {
      isMounted = false;
    };
  }, []);

  // Token countdown timer
  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const timer = setInterval(() => {
      if (keycloak.tokenParsed?.exp) {
        const remaining = Math.max(0, Math.round(keycloak.tokenParsed.exp - Date.now() / 1000));
        setSecondsRemaining(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isAuthenticated, token]);

  const login = async () => {
    await keycloak.login();
  };

  const register = async () => {
    await keycloak.register();
  };

  const logout = async () => {
    await keycloak.logout({
      redirectUri: window.location.origin,
    });
  };

  const hasRole = (role: string): boolean => {
    if (!user) return false;
    return user.roles.includes(role);
  };

  const hasRealmRole = (role: string): boolean => {
    if (!user) return false;
    return user.realmRoles.includes(role);
  };

  const hasClientRole = (client: string, role: string): boolean => {
    if (!user) return false;
    const fullRole = `${client}:${role}`;
    return user.clientRoles.includes(fullRole) || user.roles.includes(fullRole) || user.roles.includes(role);
  };

  const refreshToken = async (minValidity = 30): Promise<string | null> => {
    try {
      const refreshed = await keycloak.updateToken(minValidity);
      if (refreshed && keycloak.token) {
        setToken(keycloak.token);
        updateUserState(true);
      }
      return keycloak.token || null;
    } catch {
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);
      setSecondsRemaining(0);
      return null;
    }
  };

  const value = useMemo<AuthContextType>(
    () => ({
      isAuthenticated,
      isLoading,
      user,
      token,
      secondsRemaining,
      login,
      logout,
      register,
      hasRole,
      hasRealmRole,
      hasClientRole,
      refreshToken,
      keycloak,
    }),
    [isAuthenticated, isLoading, user, token, secondsRemaining]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
