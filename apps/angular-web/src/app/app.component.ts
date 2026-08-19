/**
 * Angular Root Application Component with 9-Dot App Switcher & User-Scoped Workspace Context
 */
import { getKeycloakInstance } from './app.config';
import { DashboardComponent } from './components/dashboard.component';
import { DEFAULT_USER_WORKSPACES, DEFAULT_WORKSPACES, WorkspaceInfo } from '@corporate-sso/shared-types';

export class AppComponent {
  static init() {
    const keycloak = getKeycloakInstance();
    const appElement = document.getElementById('app');
    if (!appElement) return;

    const isAuthenticated = Boolean(keycloak.authenticated);
    const profile = (keycloak.tokenParsed as any) || {};
    const username = profile.preferred_username || profile.name || 'Anonymous';
    const userKey = (username || '').toLowerCase().trim();

    // 1. Determine user's authorized workspaces
    let userWorkspaces: WorkspaceInfo[] = [];
    if (isAuthenticated && userKey && (DEFAULT_USER_WORKSPACES as any)[userKey]) {
      userWorkspaces = [...(DEFAULT_USER_WORKSPACES as any)[userKey]];
    } else if (isAuthenticated && userKey && userKey !== 'anonymous') {
      const registeredCompany = localStorage.getItem(`sso_registered_company_${userKey}`);
      if (registeredCompany) {
        userWorkspaces.push({
          id: `org_${userKey}_company`,
          tenantId: `org_${userKey}_company`,
          name: registeredCompany,
          type: 'b2b',
          role: 'org_admin',
          description: 'New B2B Organization Workspace',
          icon: '🏢',
          activeApps: ['lms', 'tms', 'erp', 'angular'],
        });
      }
      userWorkspaces.push({
        id: `personal_${userKey}`,
        tenantId: `personal_${userKey}`,
        name: `${username}'s Workspace`,
        type: 'b2c',
        role: 'personal',
        description: 'Personal Solo Account',
        icon: '👤',
        activeApps: ['lms', 'tms', 'erp', 'angular'],
      });
    } else {
      userWorkspaces = [...DEFAULT_WORKSPACES];
    }

    // 2. Process invitation link if landed via ?invited_org=...
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const invitedOrg = params.get('invited_org');
      if (invitedOrg && userKey) {
        const storageKey = userKey ? `sso_custom_workspaces_${userKey}` : 'sso_custom_workspaces';
        const targetWs = DEFAULT_WORKSPACES.find((w) => w.tenantId === invitedOrg) || {
          id: invitedOrg,
          tenantId: invitedOrg,
          name: invitedOrg === 'org_beta_202' ? 'Beta Dynamics LLC' : invitedOrg === 'org_acme_101' ? 'Acme Corporation' : 'Invited Organization',
          type: 'b2b',
          role: 'member',
          description: 'Accepted Team Invitation Workspace',
          icon: invitedOrg === 'org_beta_202' ? '🏭' : '🏢',
          activeApps: ['lms', 'tms', 'erp', 'angular'],
        };
        try {
          const raw = localStorage.getItem(storageKey);
          const custom: WorkspaceInfo[] = raw ? JSON.parse(raw) : [];
          if (!custom.some((w) => w.tenantId === invitedOrg)) {
            custom.push(targetWs);
            localStorage.setItem(storageKey, JSON.stringify(custom));
          }
          localStorage.setItem('sso_active_tenant', invitedOrg);
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);
        } catch {
          // ignore
        }
      }
    }

    // 3. Add user-scoped custom workspaces
    try {
      const storageKey = userKey ? `sso_custom_workspaces_${userKey}` : 'sso_custom_workspaces';
      const raw = localStorage.getItem(storageKey);
      const custom: WorkspaceInfo[] = raw ? JSON.parse(raw) : [];
      custom.forEach((cw) => {
        if (!userWorkspaces.some((w) => w.tenantId === cw.tenantId)) {
          userWorkspaces.push(cw);
        }
      });
    } catch {
      // ignore
    }

    // 3. Resolve active workspace
    const savedTenant = localStorage.getItem('sso_active_tenant');
    let activeWs = userWorkspaces.find((w) => w.tenantId === savedTenant);
    if (!activeWs && userWorkspaces.length > 0) {
      activeWs = userWorkspaces[0];
      localStorage.setItem('sso_active_tenant', activeWs.tenantId);
    }
    const currentWs = activeWs || userWorkspaces[0] || DEFAULT_WORKSPACES[0];

    appElement.innerHTML = `
      <header style="background: #ffffff; border-bottom: 1px solid #fed7aa; padding: 0.75rem 1.5rem; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 100;">
        <div style="display: flex; align-items: center; gap: 0.75rem; position: relative;">
          <!-- 9-Dot App Switcher Trigger -->
          <div style="position: relative; display: inline-flex; align-items: center;">
            <button id="angularAppSwitcherBtn" type="button" title="Switch Corporate Suite Apps (Waffle Menu)" style="background: transparent; border: 1px solid transparent; border-radius: 8px; padding: 0.45rem 0.55rem; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s ease;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="5" cy="5" r="1.75" fill="#334155" />
                <circle cx="12" cy="5" r="1.75" fill="#334155" />
                <circle cx="19" cy="5" r="1.75" fill="#334155" />
                <circle cx="5" cy="12" r="1.75" fill="#334155" />
                <circle cx="12" cy="12" r="1.75" fill="#334155" />
                <circle cx="19" cy="12" r="1.75" fill="#334155" />
                <circle cx="5" cy="19" r="1.75" fill="#334155" />
                <circle cx="12" cy="19" r="1.75" fill="#334155" />
                <circle cx="19" cy="19" r="1.75" fill="#334155" />
              </svg>
            </button>

            <!-- Dropdown Popover -->
            <div id="angularAppSwitcherPopover" style="display: none; position: absolute; top: calc(100% + 10px); left: 0; z-index: 9999; background-color: #ffffff; border-radius: 14px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(226, 232, 240, 1); width: 360px; max-width: 90vw; padding: 1rem; box-sizing: border-box;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; padding-bottom: 0.65rem; border-bottom: 1px solid #f1f5f9;">
                <div>
                  <div style="font-weight: 800; font-size: 0.925rem; color: #0f172a;">Corporate Suite Apps</div>
                  <div style="font-size: 0.75rem; color: #64748b;">Switch products with 1-click SSO</div>
                </div>
                ${
                  isAuthenticated
                    ? '<span style="font-size: 0.72rem; font-weight: 700; color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 0.2rem 0.55rem; border-radius: 12px;">● Active SSO</span>'
                    : '<span style="font-size: 0.72rem; font-weight: 600; color: #64748b; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.2rem 0.55rem; border-radius: 12px;">○ Not Signed In</span>'
                }
              </div>

              <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.65rem;">
                <a href="http://localhost:6001" style="display: flex; flex-direction: column; padding: 0.7rem 0.75rem; border-radius: 10px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0; box-sizing: border-box; min-width: 0;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;"><span style="font-size: 1.35rem;">📚</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6001</span></div>
                  <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Corporate LMS</div>
                  <div style="font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Courses & Learning</div>
                </a>
                <a href="http://localhost:6002" style="display: flex; flex-direction: column; padding: 0.7rem 0.75rem; border-radius: 10px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0; box-sizing: border-box; min-width: 0;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;"><span style="font-size: 1.35rem;">🎯</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6002</span></div>
                  <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Corporate TMS</div>
                  <div style="font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Training & Sessions</div>
                </a>
                <a href="http://localhost:6003" style="display: flex; flex-direction: column; padding: 0.7rem 0.75rem; border-radius: 10px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0; box-sizing: border-box; min-width: 0;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;"><span style="font-size: 1.35rem;">💼</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6003</span></div>
                  <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Corporate ERP</div>
                  <div style="font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Planning & Finance</div>
                </a>
                <a href="http://localhost:6004" style="display: flex; flex-direction: column; padding: 0.7rem 0.75rem; border-radius: 10px; text-decoration: none; background: #fff7ed; border: 2px solid #ea580c; box-sizing: border-box; min-width: 0;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;"><span style="font-size: 1.35rem;">🅰️</span><span style="font-size: 0.65rem; font-weight: 800; color: #ea580c; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px;">CURRENT</span></div>
                  <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Angular Portal</div>
                  <div style="font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Standalone SPA</div>
                </a>
                <a href="http://localhost:6080" target="_blank" style="display: flex; flex-direction: column; padding: 0.7rem 0.75rem; border-radius: 10px; text-decoration: none; background: #ffffff; border: 1px solid #e2e8f0; box-sizing: border-box; min-width: 0; grid-column: span 2;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;"><span style="font-size: 1.35rem;">🏰</span><span style="font-size: 0.65rem; font-family: monospace; color: #94a3b8;">:6080</span></div>
                  <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Keycloak IdP Admin Console</div>
                  <div style="font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Central Identity, Realms & Sessions ↗</div>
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
          <a href="#dashboard" style="color: #ea580c; text-decoration: none; font-weight: 700; background: #fff7ed; padding: 0.35rem 0.75rem; border-radius: 6px; border: 1px solid #ffedd5;">
            Angular Dashboard
          </a>
          <a href="#tokens" style="color: #64748b; text-decoration: none; font-weight: 500; padding: 0.35rem 0.6rem;">
            Token Inspector
          </a>
          <a href="#sso-status" style="color: #64748b; text-decoration: none; font-weight: 500; padding: 0.35rem 0.6rem;">
            SSO Session
          </a>
        </nav>

        <div style="display: flex; align-items: center; gap: 0.75rem;">
          ${
            isAuthenticated
              ? `
              <!-- Angular Workspace Selector -->
              <div style="position: relative; display: inline-flex; align-items: center;">
                <button id="angularWorkspaceBtn" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 20px; padding: 0.35rem 0.75rem; display: inline-flex; align-items: center; gap: 0.45rem; cursor: pointer; font-size: 0.825rem; font-weight: 600; color: #0f172a;">
                  <span>${currentWs.icon}</span>
                  <span id="angularWorkspaceLabel">${currentWs.name}</span>
                  <span style="font-size: 0.65rem; font-weight: 700; text-transform: uppercase; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 0.1rem 0.35rem; border-radius: 4px;">${currentWs.role === 'org_admin' ? 'Admin' : currentWs.type === 'b2b' ? 'B2B' : 'B2C'}</span>
                </button>

                <div id="angularWorkspacePopover" style="display: none; position: absolute; top: calc(100% + 8px); right: 0; z-index: 9999; background-color: #ffffff; border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.12), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(226, 232, 240, 1); width: 300px; padding: 0.85rem;">
                  <div style="font-weight: 800; font-size: 0.875rem; color: #0f172a; margin-bottom: 0.5rem; padding-bottom: 0.4rem; border-bottom: 1px solid #f1f5f9;">Switch Workspace</div>
                  <div style="font-size: 0.68rem; font-weight: 700; color: #64748b; margin-bottom: 0.3rem;">AUTHORIZED WORKSPACES</div>
                  ${userWorkspaces
                    .map(
                      (ws) => `
                    <button class="ws-select-btn" data-tenant="${ws.tenantId}" style="width: 100%; text-align: left; padding: 0.5rem; border-radius: 6px; border: ${ws.tenantId === currentWs.tenantId ? '1.5px solid #ea580c' : '1px solid #e2e8f0'}; margin-bottom: 0.35rem; background: ${ws.tenantId === currentWs.tenantId ? '#fff7ed' : 'white'}; cursor: pointer; font-size: 0.8rem; font-weight: 600; display: flex; justify-content: space-between; align-items: center;">
                      <span>${ws.icon} ${ws.name}</span>
                      ${ws.tenantId === currentWs.tenantId ? '<span style="color: #ea580c; font-weight: bold;">✓</span>' : ''}
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <div style="font-size: 0.85rem; font-weight: 600; color: #0f172a;">
                👤 ${username}
              </div>
              <button id="logoutBtn" style="background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; padding: 0.45rem 1rem; border-radius: 6px; font-size: 0.85rem; font-weight: 700; cursor: pointer;">
                Sign Out (SLO)
              </button>`
              : `
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <button id="headerRegisterBtn" style="background: #ffffff; color: #ea580c; border: 1px solid #fed7aa; padding: 0.45rem 0.9rem; border-radius: 6px; font-size: 0.85rem; font-weight: 700; cursor: pointer;">
                  ✨ Register / Free Trial
                </button>
                <button id="headerLoginBtn" style="background: #ea580c; color: white; border: none; padding: 0.45rem 1.1rem; border-radius: 6px; font-size: 0.85rem; font-weight: 700; cursor: pointer; box-shadow: 0 2px 6px rgba(234, 88, 12, 0.25);">
                  Sign In with Corporate SSO
                </button>
              </div>`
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

    // Workspace Selector toggle logic
    const wsBtn = document.getElementById('angularWorkspaceBtn');
    const wsPopover = document.getElementById('angularWorkspacePopover');
    if (wsBtn && wsPopover) {
      wsBtn.onclick = (e) => {
        e.stopPropagation();
        const isHidden = wsPopover.style.display === 'none';
        wsPopover.style.display = isHidden ? 'block' : 'none';
      };

      document.addEventListener('click', (e) => {
        if (!wsPopover.contains(e.target as Node) && e.target !== wsBtn) {
          wsPopover.style.display = 'none';
        }
      });

      document.querySelectorAll('.ws-select-btn').forEach((btn) => {
        (btn as HTMLButtonElement).onclick = () => {
          const tenant = btn.getAttribute('data-tenant');
          if (tenant) {
            localStorage.setItem('sso_active_tenant', tenant);
            window.location.reload();
          }
        };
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

    const headerRegisterBtn = document.getElementById('headerRegisterBtn');
    if (headerRegisterBtn) {
      headerRegisterBtn.onclick = () => keycloak.register({ redirectUri: window.location.origin });
    }
  }
}
