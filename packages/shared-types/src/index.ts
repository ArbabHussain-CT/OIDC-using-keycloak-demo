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

export function isUserAuthorizedForTenant(
  username: string | undefined,
  tenantId: string | undefined,
  customWorkspaces: WorkspaceInfo[] = []
): boolean {
  if (!username || !tenantId) return false;
  const userKey = username.toLowerCase();

  // Check pre-seeded default memberships
  const allowedTenants = DEFAULT_USER_MEMBERSHIPS[userKey];
  if (allowedTenants && allowedTenants.includes(tenantId)) {
    return true;
  }

  // Personal workspace matching username
  if (
    tenantId === `personal_${userKey}` ||
    tenantId === `personal_${userKey}_999` ||
    tenantId.startsWith(`personal_${userKey}_`) ||
    tenantId.includes(`_${userKey}_`)
  ) {
    return true;
  }

  // Custom workspaces belonging to / created for this user
  if (customWorkspaces.some((w) => w.tenantId === tenantId)) {
    return true;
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
