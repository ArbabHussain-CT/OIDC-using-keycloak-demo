import { Request, Response, NextFunction } from 'express';
import { verifyToken, AuthenticatedUser } from './jwt.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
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

    if (!req.user.roles.includes(requiredRole)) {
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
