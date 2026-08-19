import Keycloak from 'keycloak-js';
import type { ClientAuthConfig } from './types.js';

export interface KeycloakClientWrapper {
  keycloak: Keycloak;
  initKeycloak: () => Promise<boolean>;
}

export function createKeycloakClient(config: ClientAuthConfig): KeycloakClientWrapper {
  const url = config.url || 'http://localhost:6080';
  const realm = config.realm || 'corporate';

  const keycloak = new (Keycloak as unknown as { new (opts: Record<string, unknown>): Keycloak })({
    url,
    realm,
    clientId: config.clientId,
  });

  let initPromise: Promise<boolean> | null = null;

  const initKeycloak = (): Promise<boolean> => {
    if (initPromise) {
      return initPromise;
    }

    initPromise = keycloak
      .init({
        onLoad: config.onLoad || 'check-sso',
        pkceMethod: config.pkceMethod || 'S256',
        checkLoginIframe: false,
        silentCheckSsoFallback: false,
        silentCheckSsoRedirectUri: config.silentCheckSsoRedirectUri,
      })
      .then((authenticated) => Boolean(authenticated))
      .catch((err) => {
        console.warn(`[Corporate SSO Client: ${config.clientId}] Init failed:`, err);
        return false;
      });

    return initPromise;
  };

  return {
    keycloak,
    initKeycloak,
  };
}
