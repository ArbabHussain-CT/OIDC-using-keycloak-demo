import type { ReactNode } from 'react';
import type Keycloak from 'keycloak-js';
import type { AuthenticatedUser } from '@corporate-sso/shared-types';

export type { AuthenticatedUser };

export interface ClientAuthConfig {
  url?: string;
  realm?: string;
  clientId: string;
  onLoad?: 'check-sso' | 'login-required';
  pkceMethod?: 'S256';
  silentCheckSsoRedirectUri?: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthenticatedUser | null;
  token: string | null;
  secondsRemaining: number;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  register: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasRealmRole: (role: string) => boolean;
  hasClientRole: (client: string, role: string) => boolean;
  refreshToken: (minValidity?: number) => Promise<string | null>;
  keycloak: Keycloak | null;
}

export interface KeycloakAuthProviderProps {
  children: ReactNode;
  config?: ClientAuthConfig;
  keycloak?: Keycloak;
  onAuthSuccess?: (user: AuthenticatedUser) => void;
  onAuthError?: (error: unknown) => void;
}
