/**
 * Common Corporate Identity and Product Contracts
 */

export interface KeycloakUserClaims {
  sub: string;
  preferred_username: string;
  email?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  realm_access?: {
    roles: string[];
  };
  resource_access?: Record<string, { roles: string[] }>;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  email?: string;
  name?: string;
  roles: string[];
  realmRoles: string[];
  clientRoles: string[];
}

export interface ApiHealthResponse {
  status: 'ok' | 'error';
  app: string;
  port: number;
  timestamp: string;
}

export interface ProductLink {
  name: string;
  url: string;
  port: number;
  description: string;
}

export const PRODUCT_PORTS = {
  LMS_WEB: 6001,
  TMS_WEB: 6002,
  ERP_WEB: 6003,
  LMS_API: 6011,
  TMS_API: 6012,
  ERP_API: 6013,
  KEYCLOAK: 6080,
  POSTGRES: 6043,
} as const;
