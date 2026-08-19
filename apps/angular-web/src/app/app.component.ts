/**
 * Angular Root Application Component
 */
import { getKeycloakInstance } from './app.config';
import { DashboardComponent } from './components/dashboard.component';

export class AppComponent {
  static init() {
    const keycloak = getKeycloakInstance();
    const appElement = document.getElementById('app');
    if (!appElement) return;

    const isAuthenticated = Boolean(keycloak.authenticated);
    const profile = (keycloak.tokenParsed as any) || {};
    const username = profile.preferred_username || profile.name || 'Anonymous';

    appElement.innerHTML = `
      <header style="background: #ffffff; border-bottom: 1px solid #fed7aa; padding: 0.75rem 1.5rem; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 100;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span style="font-size: 1.5rem;">🅰️</span>
          <div>
            <div style="font-weight: 800; color: #0f172a; font-size: 1.1rem; letter-spacing: -0.01em;">Corporate Angular Portal</div>
            <div style="font-size: 0.75rem; color: #ea580c; font-family: monospace;">PORT :6004 • STANDALONE SPA</div>
          </div>
        </div>

        <nav style="display: flex; gap: 0.75rem; align-items: center; font-size: 0.875rem;">
          <a href="http://localhost:6001" style="color: #64748b; text-decoration: none; font-weight: 500; padding: 0.35rem 0.6rem; border-radius: 6px;">
            LMS (:6001) ${isAuthenticated ? '<span style="color: #16a34a;">●</span>' : ''}
          </a>
          <a href="http://localhost:6002" style="color: #64748b; text-decoration: none; font-weight: 500; padding: 0.35rem 0.6rem; border-radius: 6px;">
            TMS (:6002) ${isAuthenticated ? '<span style="color: #16a34a;">●</span>' : ''}
          </a>
          <a href="http://localhost:6003" style="color: #64748b; text-decoration: none; font-weight: 500; padding: 0.35rem 0.6rem; border-radius: 6px;">
            ERP (:6003) ${isAuthenticated ? '<span style="color: #16a34a;">●</span>' : ''}
          </a>
          <a href="http://localhost:6004" style="color: #ea580c; text-decoration: none; font-weight: 700; background: #fff7ed; padding: 0.35rem 0.6rem; border-radius: 6px; border: 1px solid #ffedd5;">
            Angular (:6004)
          </a>
          <a href="http://localhost:6080" target="_blank" style="color: #64748b; text-decoration: none; font-weight: 500; padding: 0.35rem 0.6rem;">
            Keycloak IdP ↗
          </a>
        </nav>

        <div style="display: flex; align-items: center; gap: 0.75rem;">
          ${
            isAuthenticated
              ? `
              <div style="font-size: 0.85rem; font-weight: 600; color: #0f172a;">
                👤 ${username}
              </div>
              <button id="logoutBtn" style="background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; padding: 0.45rem 1rem; border-radius: 6px; font-size: 0.85rem; font-weight: 700; cursor: pointer;">
                Sign Out (SLO)
              </button>`
              : `
              <button id="headerLoginBtn" style="background: #ea580c; color: white; border: none; padding: 0.45rem 1.1rem; border-radius: 6px; font-size: 0.85rem; font-weight: 700; cursor: pointer; box-shadow: 0 2px 6px rgba(234, 88, 12, 0.25);">
                Sign In with Corporate SSO
              </button>`
          }
        </div>
      </header>

      <main id="mainContent"></main>
    `;

    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
      DashboardComponent.render(mainContent);
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.onclick = () => keycloak.logout({ redirectUri: window.location.origin });
    }

    const headerLoginBtn = document.getElementById('headerLoginBtn');
    if (headerLoginBtn) {
      headerLoginBtn.onclick = () => keycloak.login({ redirectUri: window.location.origin });
    }
  }
}
