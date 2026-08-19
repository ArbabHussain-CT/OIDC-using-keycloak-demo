/**
 * Angular Root Application Component with 9-Dot App Switcher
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
        <div style="display: flex; align-items: center; gap: 0.75rem; position: relative;">
          <!-- 9-Dot App Switcher Trigger -->
          <div style="position: relative;">
            <button id="angularAppSwitcherBtn" type="button" title="Switch Corporate Suite Apps" style="background: transparent; border: 1px solid transparent; border-radius: 8px; padding: 0.45rem 0.55rem; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s ease;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="5" cy="5" r="1.5" fill="#475569" />
                <circle cx="12" cy="5" r="1.5" fill="#475569" />
                <circle cx="19" cy="5" r="1.5" fill="#475569" />
                <circle cx="5" cy="12" r="1.5" fill="#475569" />
                <circle cx="12" cy="12" r="1.5" fill="#475569" />
                <circle cx="19" cy="12" r="1.5" fill="#475569" />
                <circle cx="5" cy="19" r="1.5" fill="#475569" />
                <circle cx="12" cy="19" r="1.5" fill="#475569" />
                <circle cx="19" cy="19" r="1.5" fill="#475569" />
              </svg>
            </button>

            <!-- Dropdown Popover -->
            <div id="angularAppSwitcherPopover" style="display: none; position: absolute; top: calc(100% + 8px); left: 0; z-index: 9999; background-color: #ffffff; border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(226, 232, 240, 0.9); width: 340px; padding: 1rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; padding-bottom: 0.5rem; border-bottom: 1px solid #f1f5f9;">
                <div>
                  <div style="font-weight: 800; font-size: 0.9rem; color: #0f172a;">Corporate Suite</div>
                  <div style="font-size: 0.75rem; color: #64748b;">Cross-App Seamless SSO</div>
                </div>
                ${
                  isAuthenticated
                    ? '<span style="font-size: 0.72rem; font-weight: 700; color: #16a34a; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 0.15rem 0.5rem; borderRadius: 12px;">● SSO Active</span>'
                    : '<span style="font-size: 0.72rem; font-weight: 600; color: #94a3b8; background: #f8fafc; padding: 0.15rem 0.5rem; borderRadius: 12px;">○ Not Signed In</span>'
                }
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem;">
                <a href="http://localhost:6001" style="display: flex; flex-direction: column; padding: 0.65rem 0.75rem; border-radius: 8px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;"><span>📚</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6001</span></div>
                  <div style="font-weight: 700; font-size: 0.825rem; color: #0f172a;">Corporate LMS</div>
                  <div style="font-size: 0.7rem; color: #64748b;">Courses & Learning</div>
                </a>
                <a href="http://localhost:6002" style="display: flex; flex-direction: column; padding: 0.65rem 0.75rem; border-radius: 8px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;"><span>🎯</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6002</span></div>
                  <div style="font-weight: 700; font-size: 0.825rem; color: #0f172a;">Corporate TMS</div>
                  <div style="font-size: 0.7rem; color: #64748b;">Training & Plans</div>
                </a>
                <a href="http://localhost:6003" style="display: flex; flex-direction: column; padding: 0.65rem 0.75rem; border-radius: 8px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;"><span>💼</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6003</span></div>
                  <div style="font-weight: 700; font-size: 0.825rem; color: #0f172a;">Corporate ERP</div>
                  <div style="font-size: 0.7rem; color: #64748b;">Finance & Resource</div>
                </a>
                <a href="http://localhost:6004" style="display: flex; flex-direction: column; padding: 0.65rem 0.75rem; border-radius: 8px; text-decoration: none; background: #fff7ed; border: 1.5px solid #ea580c;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;"><span>🅰️</span><span style="font-size: 0.65rem; font-weight: 800; color: #ea580c;">ACTIVE</span></div>
                  <div style="font-weight: 700; font-size: 0.825rem; color: #0f172a;">Angular Portal</div>
                  <div style="font-size: 0.7rem; color: #64748b;">Standalone SPA</div>
                </a>
                <a href="http://localhost:6014/api/reports/public-summary" target="_blank" style="display: flex; flex-direction: column; padding: 0.65rem 0.75rem; border-radius: 8px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;"><span>⚡</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6014</span></div>
                  <div style="font-weight: 700; font-size: 0.825rem; color: #0f172a;">.NET API</div>
                  <div style="font-size: 0.7rem; color: #64748b;">C# Web API</div>
                </a>
                <a href="http://localhost:6080" target="_blank" style="display: flex; flex-direction: column; padding: 0.65rem 0.75rem; border-radius: 8px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;"><span>🏰</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6080</span></div>
                  <div style="font-weight: 700; font-size: 0.825rem; color: #0f172a;">Keycloak IdP</div>
                  <div style="font-size: 0.7rem; color: #64748b;">Admin Console</div>
                </a>
              </div>
            </div>
          </div>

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

    // App Switcher toggle logic
    const switcherBtn = document.getElementById('angularAppSwitcherBtn');
    const switcherPopover = document.getElementById('angularAppSwitcherPopover');
    if (switcherBtn && switcherPopover) {
      switcherBtn.onclick = (e) => {
        e.stopPropagation();
        const isHidden = switcherPopover.style.display === 'none';
        switcherPopover.style.display = isHidden ? 'block' : 'none';
      };

      document.addEventListener('click', (e) => {
        if (!switcherPopover.contains(e.target as Node) && e.target !== switcherBtn) {
          switcherPopover.style.display = 'none';
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') switcherPopover.style.display = 'none';
      });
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
