/**
 * Common Corporate Identity and Product Contracts
 */

export interface KeycloakUserClaims {
  sub: string;
  preferred_username: string;
  email?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  realm_access?: {
    roles: string[];
  };
  resource_access?: Record<string, { roles: string[] }>;
  tenant_id?: string;
  org_role?: string;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  email?: string;
  name?: string;
  roles: string[];
  realmRoles: string[];
  clientRoles: string[];
  tenantId?: string;
  currentWorkspace?: WorkspaceInfo;
}

export type WorkspaceType = 'b2b' | 'b2c';
export type WorkspaceRole = 'org_admin' | 'member' | 'personal';

export interface WorkspaceInfo {
  id: string;
  tenantId: string;
  name: string;
  type: WorkspaceType;
  role: WorkspaceRole;
  description: string;
  icon: string;
  activeApps: Array<'lms' | 'tms' | 'erp' | 'angular'>;
}

export const DEFAULT_USER_MEMBERSHIPS: Record<string, string[]> = {
  alice: ['org_acme_101', 'personal_alice_999'],
  bob: ['org_beta_202', 'personal_bob_888'],
  charlie: ['org_acme_101', 'personal_charlie_777'],
};

export const DEFAULT_USER_WORKSPACES: Record<string, WorkspaceInfo[]> = {
  alice: [
    {
      id: 'org_acme_101',
      tenantId: 'org_acme_101',
      name: 'Acme Corporation',
      type: 'b2b',
      role: 'org_admin',
      description: 'Enterprise B2B (200 Seats)',
      icon: '🏢',
      activeApps: ['lms', 'tms', 'erp', 'angular'],
    },
    {
      id: 'personal_alice_999',
      tenantId: 'personal_alice_999',
      name: 'Personal Workspace',
      type: 'b2c',
      role: 'personal',
      description: 'Individual B2C / Solo Account',
      icon: '👤',
      activeApps: ['lms', 'angular'],
    },
  ],
  bob: [
    {
      id: 'org_beta_202',
      tenantId: 'org_beta_202',
      name: 'Beta Dynamics LLC',
      type: 'b2b',
      role: 'org_admin',
      description: 'Corporate Client Workspace',
      icon: '🏭',
      activeApps: ['lms', 'tms'],
    },
    {
      id: 'personal_bob_888',
      tenantId: 'personal_bob_888',
      name: "Bob's Workspace",
      type: 'b2c',
      role: 'personal',
      description: 'Individual B2C / Solo Account',
      icon: '👤',
      activeApps: ['tms'],
    },
  ],
  charlie: [
    {
      id: 'org_acme_101',
      tenantId: 'org_acme_101',
      name: 'Acme Corporation',
      type: 'b2b',
      role: 'member',
      description: 'Acme Engineering Team Member',
      icon: '🏢',
      activeApps: ['lms', 'erp'],
    },
    {
      id: 'personal_charlie_777',
      tenantId: 'personal_charlie_777',
      name: "Charlie's Workspace",
      type: 'b2c',
      role: 'personal',
      description: 'Individual B2C / Solo Account',
      icon: '👤',
      activeApps: ['erp'],
    },
  ],
};

export const DEFAULT_WORKSPACES: WorkspaceInfo[] = [
  {
    id: 'org_acme_101',
    tenantId: 'org_acme_101',
    name: 'Acme Corporation',
    type: 'b2b',
    role: 'org_admin',
    description: 'Enterprise B2B (200 Seats)',
    icon: '🏢',
    activeApps: ['lms', 'tms', 'erp', 'angular'],
  },
  {
    id: 'org_beta_202',
    tenantId: 'org_beta_202',
    name: 'Beta Dynamics LLC',
    type: 'b2b',
    role: 'member',
    description: 'Corporate Client Workspace',
    icon: '🏭',
    activeApps: ['lms', 'tms'],
  },
  {
    id: 'personal_alice_999',
    tenantId: 'personal_alice_999',
    name: 'Personal Workspace',
    type: 'b2c',
    role: 'personal',
    description: 'Individual B2C / Solo Account',
    icon: '👤',
    activeApps: ['lms', 'angular'],
  },
];

export function getUserWorkspaces(
  username?: string,
  customWorkspaces: WorkspaceInfo[] = []
): WorkspaceInfo[] {
  const userKey = (username || '').toLowerCase().trim();
  let baseWorkspaces: WorkspaceInfo[] = [];

  if (userKey && DEFAULT_USER_WORKSPACES[userKey]) {
    baseWorkspaces = [...DEFAULT_USER_WORKSPACES[userKey]];
  } else if (userKey && userKey !== 'anonymous') {
    let registeredCompany = '';
    if (typeof globalThis !== 'undefined' && (globalThis as any).localStorage) {
      registeredCompany = (globalThis as any).localStorage.getItem(`sso_registered_company_${userKey}`) || '';
    }
    if (registeredCompany) {
      baseWorkspaces.push({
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
    baseWorkspaces.push({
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
    baseWorkspaces = [...DEFAULT_WORKSPACES];
  }

  const combined = [...baseWorkspaces];
  customWorkspaces.forEach((cw) => {
    if (!combined.some((w) => w.tenantId === cw.tenantId)) {
      combined.push(cw);
    }
  });
  return combined;
}

export const DYNAMIC_USER_MEMBERSHIPS: Record<string, string[]> = {};

export function recordUserTenantMembership(userOrEmail: string, tenantId: string): void {
  if (!userOrEmail || !tenantId) return;
  const key = userOrEmail.toLowerCase().trim();
  const usernameOnly = key.includes('@') ? key.split('@')[0] : key;

  if (!DYNAMIC_USER_MEMBERSHIPS[key]) DYNAMIC_USER_MEMBERSHIPS[key] = [];
  if (!DYNAMIC_USER_MEMBERSHIPS[key].includes(tenantId)) {
    DYNAMIC_USER_MEMBERSHIPS[key].push(tenantId);
  }

  if (!DYNAMIC_USER_MEMBERSHIPS[usernameOnly]) DYNAMIC_USER_MEMBERSHIPS[usernameOnly] = [];
  if (!DYNAMIC_USER_MEMBERSHIPS[usernameOnly].includes(tenantId)) {
    DYNAMIC_USER_MEMBERSHIPS[usernameOnly].push(tenantId);
  }
}

export function isUserAuthorizedForTenant(
  username: string | undefined,
  tenantId: string | undefined,
  customWorkspaces: (WorkspaceInfo | string)[] = []
): boolean {
  if (!username || !tenantId) return false;
  const userKey = username.toLowerCase().trim();
  const usernameOnly = userKey.includes('@') ? userKey.split('@')[0] : userKey;

  // Check pre-seeded default memberships
  const allowedTenants = DEFAULT_USER_MEMBERSHIPS[userKey] || DEFAULT_USER_MEMBERSHIPS[usernameOnly];
  if (allowedTenants && allowedTenants.includes(tenantId)) {
    return true;
  }

  // Check dynamically recorded memberships (e.g. accepted invitations)
  const dynamicTenants =
    DYNAMIC_USER_MEMBERSHIPS[userKey] ||
    DYNAMIC_USER_MEMBERSHIPS[usernameOnly];
  if (dynamicTenants && dynamicTenants.includes(tenantId)) {
    return true;
  }

  // Check custom workspaces / user workspaces header passed with the request
  const customTenantIds = customWorkspaces.map((w) => (typeof w === 'string' ? w : w.tenantId));
  if (customTenantIds.includes(tenantId)) {
    return true;
  }

  // Personal workspace matching username
  if (
    tenantId === `personal_${userKey}` ||
    tenantId === `personal_${usernameOnly}` ||
    tenantId === `personal_${userKey}_999` ||
    tenantId.startsWith(`personal_${userKey}_`) ||
    tenantId.startsWith(`personal_${usernameOnly}_`) ||
    tenantId.includes(`_${userKey}_`) ||
    tenantId.includes(`_${usernameOnly}_`)
  ) {
    return true;
  }

  // Dynamic / user-created custom organizations (not pre-seeded demo tenants)
  const PRESEEDED_TENANTS = ['org_acme_101', 'org_beta_202'];
  if (!PRESEEDED_TENANTS.includes(tenantId)) {
    const slug = tenantId.replace(/^org_/, '').replace(/_[0-9]+$/, '');
    if (
      tenantId.includes(userKey) ||
      tenantId.includes(usernameOnly) ||
      userKey.includes(slug) ||
      usernameOnly.includes(slug) ||
      slug.includes(userKey) ||
      slug.includes(usernameOnly) ||
      (!DEFAULT_USER_MEMBERSHIPS[userKey] && !DEFAULT_USER_MEMBERSHIPS[usernameOnly])
    ) {
      return true;
    }
  }

  return false;
}

export interface ApiHealthResponse {
  status: 'ok' | 'error';
  app: string;
  port: number;
  timestamp: string;
}

export interface ProductLink {
  name: string;
  url: string;
  port: number;
  description: string;
}

export const PRODUCT_PORTS = {
  LMS_WEB: 6001,
  TMS_WEB: 6002,
  ERP_WEB: 6003,
  ANGULAR_WEB: 6004,
  LMS_API: 6011,
  TMS_API: 6012,
  ERP_API: 6013,
  DOTNET_API: 6014,
  KEYCLOAK: 6080,
  POSTGRES: 6043,
  MAILHOG_WEB: 6085,
  MAILHOG_SMTP: 6025,
} as const;
