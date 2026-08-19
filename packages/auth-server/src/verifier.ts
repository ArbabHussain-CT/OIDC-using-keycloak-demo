import { createRemoteJWKSet, decodeJwt, jwtVerify, JWTVerifyGetKey } from 'jose';
import type { AuthenticatedUser, KeycloakUserClaims } from '@corporate-sso/shared-types';

export interface TokenVerifierConfig {
  keycloakUrl?: string;
  realm?: string;
  issuer?: string;
  jwksUri?: string;
  jwksKeySet?: JWTVerifyGetKey;
}

export interface TokenVerifier {
  readonly issuer: string;
  readonly jwksUri: string;
  verifyToken(token: string): Promise<AuthenticatedUser>;
  decodeClaims(token: string): KeycloakUserClaims | null;
  hasRealmRole(user: AuthenticatedUser, role: string): boolean;
  hasClientRole(user: AuthenticatedUser, client: string, role: string): boolean;
}

export function createTokenVerifier(config: TokenVerifierConfig = {}): TokenVerifier {
  const keycloakUrl = config.keycloakUrl || process.env.KEYCLOAK_URL || 'http://localhost:6080';
  const realm = config.realm || process.env.KEYCLOAK_REALM || 'corporate';
  const issuer = config.issuer || `${keycloakUrl}/realms/${realm}`;
  const jwksUri = config.jwksUri || `${issuer}/protocol/openid-connect/certs`;

  const JWKS = config.jwksKeySet || createRemoteJWKSet(new URL(jwksUri));

  async function verifyToken(token: string): Promise<AuthenticatedUser> {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer,
    });

    const realmAccess = (payload as Record<string, unknown>).realm_access as { roles?: string[] } | undefined;
    const resourceAccess = (payload as Record<string, unknown>).resource_access as Record<string, { roles?: string[] }> | undefined;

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

    return {
      id: payload.sub || '',
      username: ((payload as Record<string, unknown>).preferred_username as string) || payload.sub || '',
      email: (payload as Record<string, unknown>).email as string | undefined,
      name: (payload as Record<string, unknown>).name as string | undefined,
      roles: allRoles,
      realmRoles,
      clientRoles,
    };
  }

  function decodeClaims(token: string): KeycloakUserClaims | null {
    try {
      const claims = decodeJwt(token);
      return claims as unknown as KeycloakUserClaims;
    } catch {
      return null;
    }
  }

  function hasRealmRole(user: AuthenticatedUser, role: string): boolean {
    return Boolean(user.realmRoles && user.realmRoles.includes(role));
  }

  function hasClientRole(user: AuthenticatedUser, client: string, role: string): boolean {
    const prefixedRole = `${client}:${role}`;
    return Boolean(
      (user.clientRoles && user.clientRoles.includes(prefixedRole)) ||
      (user.roles && user.roles.includes(prefixedRole)) ||
      (user.roles && user.roles.includes(role))
    );
  }

  return {
    issuer,
    jwksUri,
    verifyToken,
    decodeClaims,
    hasRealmRole,
    hasClientRole,
  };
}
