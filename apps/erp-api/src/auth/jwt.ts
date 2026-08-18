import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';

const KEYCLOAK_ISSUER = 'http://localhost:6080/realms/corporate';
const KEYCLOAK_JWKS_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/certs';

// Remote JWKS key set cache
const JWKS = createRemoteJWKSet(new URL(KEYCLOAK_JWKS_URL));

export interface AuthenticatedUser {
  id: string;
  username: string;
  email?: string;
  roles: string[];
}

export async function verifyToken(token: string): Promise<{ payload: JWTPayload; user: AuthenticatedUser }> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: KEYCLOAK_ISSUER,
  });

  const realmAccess = payload.realm_access as { roles?: string[] } | undefined;
  const roles = realmAccess?.roles || [];

  const user: AuthenticatedUser = {
    id: payload.sub || '',
    username: (payload.preferred_username as string) || '',
    email: payload.email as string | undefined,
    roles,
  };

  return { payload, user };
}
