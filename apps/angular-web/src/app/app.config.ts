/**
 * Angular Application Configuration & Keycloak Initialization Factory
 * Pattern for Angular 17/18/19 Standalone Architecture using keycloak-js / keycloak-angular
 */

import Keycloak from 'keycloak-js';

export interface KeycloakInitConfig {
  url: string;
  realm: string;
  clientId: string;
}

export const KEYCLOAK_CONFIG: KeycloakInitConfig = {
  url: 'http://localhost:6080',
  realm: 'corporate',
  clientId: 'corporate-angular',
};

let keycloakInstance: Keycloak | null = null;

export function getKeycloakInstance(): Keycloak {
  if (!keycloakInstance) {
    keycloakInstance = new Keycloak({
      url: KEYCLOAK_CONFIG.url,
      realm: KEYCLOAK_CONFIG.realm,
      clientId: KEYCLOAK_CONFIG.clientId,
    });
  }
  return keycloakInstance;
}

/**
 * APP_INITIALIZER Factory Function for Angular
 */
export async function initializeKeycloak(keycloak: Keycloak): Promise<boolean> {
  try {
    const authenticated = await keycloak.init({
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
      pkceMethod: 'S256',
      checkLoginIframe: false,
      silentCheckSsoFallback: false,
    });

    console.log(`[Angular Keycloak] Initialized. Authenticated: ${authenticated}`);
    return Boolean(authenticated);
  } catch (error) {
    console.warn('[Angular Keycloak] Initialization fallback/error:', error);
    return false;
  }
}
