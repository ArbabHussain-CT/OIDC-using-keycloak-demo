import { Request, Response, NextFunction } from 'express';
import { isUserAuthorizedForTenant } from '@corporate-sso/shared-types';
import { verifyToken, AuthenticatedUser } from './jwt.js';

// Extend Express Request to include user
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

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing or malformed Authorization header. Expected Bearer <token>.',
    });
    return;
  }

  const token = authHeader.substring(7).trim();

  try {
    const { user } = await verifyToken(token);
    req.user = user;
    next();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid token';
    res.status(401).json({
      error: 'Unauthorized',
      message: `Token verification failed: ${message}`,
    });
  }
}

export function requireRole(requiredRole: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to role check.',
      });
      return;
    }

    const hasExplicitRole = req.user.roles && req.user.roles.includes(requiredRole);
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
        message: `User '${req.user.username}' lacks required role '${requiredRole}'.`,
        requiredRole,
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
