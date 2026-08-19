import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import keycloak, { initKeycloak } from '../services/keycloak';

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
  secondsRemaining: number;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  register: () => Promise<void>;
  hasRole: (role: string) => boolean;
  refreshToken: (minValidity?: number) => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);

  const updateUserState = (authenticated: boolean) => {
    setIsAuthenticated(authenticated);
    if (authenticated && keycloak.tokenParsed) {
      setToken(keycloak.token || null);
      const parsed = keycloak.tokenParsed;
      const realmAccess = parsed.realm_access;
      const roles = realmAccess?.roles || [];

      setUser({
        id: parsed.sub || '',
        username: ((parsed as Record<string, unknown>).preferred_username as string) || '',
        email: (parsed as Record<string, unknown>).email as string | undefined,
        firstName: (parsed as Record<string, unknown>).given_name as string | undefined,
        lastName: (parsed as Record<string, unknown>).family_name as string | undefined,
        roles,
      });

      if (parsed.exp) {
        setSecondsRemaining(Math.max(0, Math.round(parsed.exp - Date.now() / 1000)));
      }
    } else {
      setUser(null);
      setToken(null);
      setSecondsRemaining(0);
    }
  };

  useEffect(() => {
    initKeycloak()
      .then((authenticated) => {
        updateUserState(Boolean(authenticated));
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('[LMS Auth] Keycloak initialization error:', err);
        setIsAuthenticated(false);
        setIsLoading(false);
      });

    keycloak.onAuthRefreshSuccess = () => {
      if (keycloak.token) {
        setToken(keycloak.token);
        updateUserState(true);
      }
    };

    keycloak.onAuthLogout = () => {
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);
      setSecondsRemaining(0);
    };
  }, []);

  // 1-second countdown timer for active token expiration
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
    try {
      await keycloak.login({
        redirectUri: window.location.origin + '/',
      });
    } catch (err) {
      console.error('[LMS Auth] login error:', err);
    }
  };

  const register = async () => {
    try {
      await keycloak.register({
        redirectUri: window.location.origin + '/',
      });
    } catch (err) {
      console.error('[LMS Auth] register error:', err);
    }
  };

  const logout = async () => {
    try {
      await keycloak.logout({
        redirectUri: window.location.origin + '/?logged_out=true',
      });
    } catch (err) {
      console.error('[LMS Auth] logout error:', err);
    }
  };

  const hasRole = (role: string): boolean => {
    if (!user || !user.roles) return false;
    return user.roles.includes(role);
  };

  const refreshToken = async (minValidity: number = -1): Promise<string | null> => {
    try {
      await keycloak.updateToken(minValidity);
      if (keycloak.token) {
        setToken(keycloak.token);
        updateUserState(true);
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
        secondsRemaining,
        login,
        logout,
        register,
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
