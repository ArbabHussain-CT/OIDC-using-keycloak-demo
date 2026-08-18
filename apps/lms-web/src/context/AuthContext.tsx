import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import keycloak from '../services/keycloak';

export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

export interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  token: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  refreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    keycloak
      .init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      })
      .then((authenticated) => {
        if (!isMounted) return;

        setIsAuthenticated(authenticated);
        if (authenticated && keycloak.tokenParsed) {
          setToken(keycloak.token || null);
          const parsed = keycloak.tokenParsed;
          const realmAccess = parsed.realm_access;
          const roles = realmAccess?.roles || [];

          setUser({
            id: parsed.sub || '',
            username: (parsed as Record<string, unknown>).preferred_username as string || '',
            email: (parsed as Record<string, unknown>).email as string | undefined,
            firstName: (parsed as Record<string, unknown>).given_name as string | undefined,
            lastName: (parsed as Record<string, unknown>).family_name as string | undefined,
            roles,
          });
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('[LMS Auth] Keycloak initialization failed:', err);
        if (isMounted) {
          setIsLoading(false);
        }
      });

    keycloak.onAuthRefreshSuccess = () => {
      if (isMounted && keycloak.token) {
        setToken(keycloak.token);
      }
    };

    keycloak.onAuthLogout = () => {
      if (isMounted) {
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
      }
    };

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async () => {
    await keycloak.login({
      redirectUri: window.location.origin,
    });
  };

  const logout = async () => {
    await keycloak.logout({
      redirectUri: window.location.origin,
    });
  };

  const hasRole = (role: string): boolean => {
    if (!user || !user.roles) return false;
    return user.roles.includes(role);
  };

  const refreshToken = async (): Promise<string | null> => {
    try {
      const refreshed = await keycloak.updateToken(30);
      if (refreshed && keycloak.token) {
        setToken(keycloak.token);
        return keycloak.token;
      }
      return token;
    } catch (err) {
      console.error('[LMS Auth] Token refresh error:', err);
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        token,
        login,
        logout,
        hasRole,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
