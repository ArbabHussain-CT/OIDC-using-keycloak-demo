/**
 * Angular HTTP Client Service with Automatic Keycloak Bearer Token Injection
 */
import { getKeycloakInstance } from '../app.config';

export class ApiService {
  private static async getValidToken(): Promise<string | undefined> {
    const keycloak = getKeycloakInstance();
    if (!keycloak.authenticated) return undefined;

    try {
      // Automatically refresh token if expiring within 30s
      await keycloak.updateToken(30);
      return keycloak.token;
    } catch {
      await keycloak.login();
      return undefined;
    }
  }

  static async fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
    const token = await this.getValidToken();
    const headers = new Headers(options.headers || {});

    const activeTenant = localStorage.getItem('sso_active_tenant') || 'org_acme_101';
    headers.set('X-Tenant-ID', activeTenant);

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return fetch(url, {
      ...options,
      headers,
    });
  }

  static async fetchLmsCourses() {
    return this.fetchWithAuth('http://localhost:6011/api/courses');
  }

  static async fetchDotnetReports() {
    return this.fetchWithAuth('http://localhost:6014/api/reports');
  }
}
