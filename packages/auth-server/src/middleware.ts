import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { AuthenticatedUser, WorkspaceInfo, DEFAULT_WORKSPACES, isUserAuthorizedForTenant } from '@corporate-sso/shared-types';
import { createTokenVerifier, TokenVerifier, TokenVerifierConfig } from './verifier.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      tenantId?: string;
      workspace?: WorkspaceInfo;
    }
  }
}

export function createAuthMiddleware(verifierOrConfig: TokenVerifier | TokenVerifierConfig = {}): RequestHandler {
  const verifier = typeof (verifierOrConfig as TokenVerifier).verifyToken === 'function'
    ? (verifierOrConfig as TokenVerifier)
    : createTokenVerifier(verifierOrConfig as TokenVerifierConfig);

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or malformed Authorization header. Expected Bearer <token>',
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    try {
      const user = await verifier.verifyToken(token);
      req.user = user;
      next();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Token verification failed';
      res.status(401).json({
        error: 'Unauthorized',
        message: errorMessage,
      });
    }
  };
}

export function createTenantMiddleware(defaultTenantId = 'org_acme_101'): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const headerTenant = req.headers['x-tenant-id'] as string;
    const queryTenant = req.query.tenant_id as string;
    const userTenant = req.user?.tenantId;
    const resolvedTenant = headerTenant || queryTenant || userTenant || defaultTenantId;

    if (req.user && !isUserAuthorizedForTenant(req.user.username, resolvedTenant)) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Tenant access denied. User '${req.user.username}' is not an authorized member of organization '${resolvedTenant}'.`,
        tenantId: resolvedTenant,
        user: req.user.username,
      });
      return;
    }

    req.tenantId = resolvedTenant;
    req.workspace = DEFAULT_WORKSPACES.find((w) => w.tenantId === resolvedTenant) || {
      id: resolvedTenant,
      tenantId: resolvedTenant,
      name: resolvedTenant.startsWith('org_') ? 'B2B Client Organization' : 'Personal Workspace',
      type: resolvedTenant.startsWith('org_') ? 'b2b' : 'b2c',
      role: 'member',
      description: 'Dynamic Tenant Workspace',
      icon: resolvedTenant.startsWith('org_') ? '🏢' : '👤',
      activeApps: ['lms', 'tms', 'erp', 'angular'],
    };

    next();
  };
}

export function requireTenantAccess(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to tenant verification',
      });
      return;
    }

    const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || req.user.tenantId || 'org_acme_101';
    if (!isUserAuthorizedForTenant(req.user.username, tenantId)) {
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

export function requireRole(role: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to role verification',
      });
      return;
    }

    const hasPermission = req.user.roles && req.user.roles.includes(role);
    if (!hasPermission) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. User '${req.user.username}' lacks the required role '${role}'`,
        requiredRole: role,
        userRoles: req.user.roles || [],
      });
      return;
    }

    next();
  };
}

export function requireRealmRole(role: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to role verification',
      });
      return;
    }

    const hasPermission = req.user.realmRoles && req.user.realmRoles.includes(role);
    if (!hasPermission) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. User '${req.user.username}' lacks required realm role '${role}'`,
        requiredRole: role,
        userRoles: req.user.realmRoles || [],
      });
      return;
    }

    next();
  };
}

export function requireClientRole(client: string, role: string): RequestHandler {
  const fullRole = `${client}:${role}`;
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required prior to role verification',
      });
      return;
    }

    const hasPermission =
      (req.user.clientRoles && req.user.clientRoles.includes(fullRole)) ||
      (req.user.roles && req.user.roles.includes(fullRole)) ||
      (req.user.roles && req.user.roles.includes(role));

    if (!hasPermission) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. User '${req.user.username}' lacks required client role '${fullRole}'`,
        requiredRole: fullRole,
        userRoles: req.user.clientRoles || [],
      });
      return;
    }

    next();
  };
}
