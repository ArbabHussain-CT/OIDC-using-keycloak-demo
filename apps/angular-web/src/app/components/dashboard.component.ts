/**
 * Angular Dashboard Component
 */
import { getKeycloakInstance } from '../app.config';
import { ApiService } from '../services/api.service';

export class DashboardComponent {
  static render(container: HTMLElement) {
    const keycloak = getKeycloakInstance();
    const authenticated = keycloak.authenticated;
    const profile = keycloak.tokenParsed as any;
    const username = profile?.preferred_username || profile?.name || 'Anonymous';
    const email = profile?.email || 'N/A';
    const roles = (keycloak.realmAccess?.roles || []).filter((r) => !r.startsWith('default-'));

    container.innerHTML = `
      <div style="padding: 1.5rem; max-width: 1100px; margin: 0 auto;">
        <!-- Hero Header -->
        <div style="background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 1.5rem; box-shadow: 0 4px 12px rgba(234, 88, 12, 0.2);">
          <div style="display: inline-block; padding: 0.25rem 0.75rem; background: rgba(255,255,255,0.2); border-radius: 20px; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; margin-bottom: 0.5rem;">
            🅰️ Angular 18 Single Page Application
          </div>
          <h1 style="margin: 0; font-size: 1.8rem; font-weight: 800;">Corporate Angular Portal</h1>
          <p style="margin: 0.5rem 0 0; opacity: 0.9; font-size: 0.95rem;">
            Integrated with Keycloak via <code>keycloak-angular</code> OIDC PKCE and automatic HTTP Interceptor.
          </p>
        </div>

        ${
          authenticated
            ? `
          <!-- Authenticated State -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.5rem;">
            <!-- User Profile Card -->
            <div style="background: white; border: 1px solid #fed7aa; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 6px rgba(0,0,0,0.04);">
              <h3 style="margin-top: 0; color: #9a3412; display: flex; align-items: center; gap: 0.5rem;">
                <span>👤</span> Active Identity Session
              </h3>
              <div style="margin-bottom: 0.75rem;">
                <span style="font-size: 0.85rem; color: #64748b;">Authenticated User:</span>
                <div style="font-weight: 700; font-size: 1.1rem; color: #0f172a;">${username}</div>
              </div>
              <div style="margin-bottom: 0.75rem;">
                <span style="font-size: 0.85rem; color: #64748b;">Email Address:</span>
                <div style="font-size: 0.95rem; color: #334155;">${email}</div>
              </div>
              <div>
                <span style="font-size: 0.85rem; color: #64748b;">Assigned Realm Roles:</span>
                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.35rem;">
                  ${roles
                    .map(
                      (r) => `
                    <span style="background: #fff7ed; color: #ea580c; border: 1px solid #ffedd5; font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 6px;">
                      ${r}
                    </span>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>

            <!-- Cross-Application SSO Nav -->
            <div style="background: white; border: 1px solid #fed7aa; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 6px rgba(0,0,0,0.04);">
              <h3 style="margin-top: 0; color: #9a3412; display: flex; align-items: center; gap: 0.5rem;">
                <span>🔄</span> Cross-App Silent SSO
              </h3>
              <p style="font-size: 0.85rem; color: #64748b; margin-top: 0;">
                Because you are authenticated with the Corporate Keycloak realm, you can navigate seamlessly to any product without entering passwords:
              </p>
              <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                <a href="http://localhost:6001" target="_blank" style="padding: 0.5rem 0.75rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; text-decoration: none; color: #2563eb; font-weight: 600; font-size: 0.85rem;">
                  📚 Open LMS (Learning Management) (:6001) ↗
                </a>
                <a href="http://localhost:6002" target="_blank" style="padding: 0.5rem 0.75rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; text-decoration: none; color: #0284c7; font-weight: 600; font-size: 0.85rem;">
                  🎯 Open TMS (Training Management) (:6002) ↗
                </a>
                <a href="http://localhost:6003" target="_blank" style="padding: 0.5rem 0.75rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; text-decoration: none; color: #059669; font-weight: 600; font-size: 0.85rem;">
                  💼 Open ERP (Enterprise Resource Planning) (:6003) ↗
                </a>
              </div>
            </div>
          </div>
        `
            : `
          <!-- Unauthenticated State -->
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 2.5rem; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">🔒</div>
            <h2 style="margin: 0; color: #0f172a; font-size: 1.4rem;">Single Sign-On Authentication Required</h2>
            <p style="color: #64748b; margin: 0.5rem 0 1.5rem; font-size: 0.95rem;">
              Click below to authenticate against the Corporate Keycloak IdP using standard PKCE Authorization Code flow.
            </p>
            <button id="loginBtn" style="background: #ea580c; color: white; border: none; padding: 0.75rem 1.75rem; font-size: 1rem; font-weight: 700; border-radius: 8px; cursor: pointer; box-shadow: 0 2px 8px rgba(234, 88, 12, 0.3);">
              Log In with Corporate SSO
            </button>
          </div>
        `
        }
      </div>
    `;

    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
      loginBtn.onclick = () => keycloak.login();
    }
  }
}
