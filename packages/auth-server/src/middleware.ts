import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { AuthenticatedUser } from '@corporate-sso/shared-types';
import { createTokenVerifier, TokenVerifier, TokenVerifierConfig } from './verifier.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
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
