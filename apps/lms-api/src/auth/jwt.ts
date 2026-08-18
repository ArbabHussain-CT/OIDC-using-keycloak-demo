import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';

export interface AuthenticatedUser {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:6080';
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM || 'corporate';
const ISSUER = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}`;
const JWKS_URI = `${ISSUER}/protocol/openid-connect/certs`;

const JWKS = createRemoteJWKSet(new URL(JWKS_URI));

export async function verifyToken(token: string): Promise<AuthenticatedUser> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: ISSUER,
  });

  const realmAccess = (payload as Record<string, unknown>).realm_access as { roles?: string[] } | undefined;
  const roles = realmAccess?.roles || [];

  return {
    id: payload.sub || '',
    username: ((payload as Record<string, unknown>).preferred_username as string) || payload.sub || '',
    email: (payload as Record<string, unknown>).email as string | undefined,
    firstName: (payload as Record<string, unknown>).given_name as string | undefined,
    lastName: (payload as Record<string, unknown>).family_name as string | undefined,
    roles,
  };
}
