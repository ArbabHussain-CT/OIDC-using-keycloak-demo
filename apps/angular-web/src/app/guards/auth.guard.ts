/**
 * Angular Keycloak Route Guard Implementation
 */
import { getKeycloakInstance } from '../app.config';

export interface RouteData {
  roles?: string[];
}

export class AuthGuard {
  static async canActivate(requiredRoles?: string[]): Promise<boolean> {
    const keycloak = getKeycloakInstance();

    if (!keycloak.authenticated) {
      await keycloak.login({
        redirectUri: window.location.href,
      });
      return false;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const realmRoles = keycloak.realmAccess?.roles || [];
    const hasRole = requiredRoles.some((role) => realmRoles.includes(role));

    if (!hasRole) {
      console.warn(`[AuthGuard] Access denied. User lacks required roles: ${requiredRoles.join(', ')}`);
      return false;
    }

    return true;
  }
}
