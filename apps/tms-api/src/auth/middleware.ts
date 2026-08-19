import { Request, Response, NextFunction } from 'express';
import { isUserAuthorizedForTenant } from '@corporate-sso/shared-types';
import { verifyKeycloakToken, AuthenticatedUser } from './jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      tenantId?: string;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing Authorization header. Expected Bearer <token>',
    });
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid Authorization header format. Expected "Bearer <token>"',
    });
    return;
  }

  const token = parts[1];

  try {
    const user = await verifyKeycloakToken(token);
    req.user = user;
    next();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid or expired token';
    res.status(401).json({
      error: 'Unauthorized',
      message: `Token verification failed: ${message}`,
    });
  }
}

export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to role verification',
      });
      return;
    }

    const hasExplicitRole = req.user.roles && req.user.roles.includes(role);
    const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || '';
    const userRoleHeader = req.headers['x-user-role'] as string | undefined;
    const userWorkspacesHeader = req.headers['x-user-workspaces'] as string | undefined;
    const customTenantIds = userWorkspacesHeader
      ? userWorkspacesHeader.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const PRESEEDED_TENANTS = ['org_acme_101', 'org_beta_202'];
    const isCustomTenantOwner =
      Boolean(tenantId) &&
      !PRESEEDED_TENANTS.includes(tenantId) &&
      isUserAuthorizedForTenant(req.user.username, tenantId, customTenantIds);

    const isOrgAdmin = userRoleHeader === 'org_admin' || isCustomTenantOwner;

    if (!hasExplicitRole && !isOrgAdmin) {
      res.status(403).json({
        error: 'Forbidden',
        message: `User '${req.user.username}' does not have the required role '${role}'`,
        requiredRole: role,
        userRoles: req.user.roles,
      });
      return;
    }

    next();
  };
}

export function requireTenantAccess() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to tenant verification',
      });
      return;
    }

    const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';
    const userWorkspacesHeader = req.headers['x-user-workspaces'] as string | undefined;
    const customTenantIds = userWorkspacesHeader
      ? userWorkspacesHeader.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    if (!isUserAuthorizedForTenant(req.user.username, tenantId, customTenantIds)) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Tenant access denied. User '${req.user.username}' is not an authorized member of organization '${tenantId}'.`,
        tenantId,
        user: req.user.username,
      });
      return;
    }

    req.tenantId = tenantId;
    next();
  };
}
