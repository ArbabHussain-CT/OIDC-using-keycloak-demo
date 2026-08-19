import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:6080',
  realm: 'corporate',
  clientId: 'corporate-tms',
});

let initPromise: Promise<boolean> | null = null;

export const initKeycloak = (): Promise<boolean> => {
  if (!initPromise) {
    initPromise = keycloak.init({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
      checkLoginIframe: false,
      silentCheckSsoFallback: false,
    });
  }
  return initPromise;
};

export default keycloak;
