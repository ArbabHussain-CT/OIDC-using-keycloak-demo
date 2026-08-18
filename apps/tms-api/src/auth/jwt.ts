import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';

export interface AuthenticatedUser {
  id: string;
  username: string;
  email?: string;
  roles: string[];
}

const KEYCLOAK_ISSUER = 'http://localhost:6080/realms/corporate';
const KEYCLOAK_JWKS_URI = new URL('http://localhost:6080/realms/corporate/protocol/openid-connect/certs');

const JWKS = createRemoteJWKSet(KEYCLOAK_JWKS_URI);

export async function verifyKeycloakToken(token: string): Promise<AuthenticatedUser> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: KEYCLOAK_ISSUER,
  });

  return extractUserFromPayload(payload);
}

function extractUserFromPayload(payload: JWTPayload): AuthenticatedUser {
  const sub = payload.sub || '';
  const username = (payload.preferred_username as string) || (payload.sub as string) || 'unknown';
  const email = payload.email as string | undefined;

  const realmAccess = payload.realm_access as { roles?: string[] } | undefined;
  const roles = realmAccess?.roles || [];

  return {
    id: sub,
    username,
    email,
    roles,
  };
}
