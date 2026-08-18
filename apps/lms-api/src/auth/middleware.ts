import { Request, Response, NextFunction } from 'express';
import { verifyToken, AuthenticatedUser } from './jwt.js';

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
      message: 'Missing or malformed Authorization header. Expected Bearer <token>',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const user = await verifyToken(token);
    req.user = user;
    next();
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Token verification failed';
    res.status(401).json({
      error: 'Unauthorized',
      message: errorMessage,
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

    if (!req.user.roles || !req.user.roles.includes(role)) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. User '${req.user.username}' lacks the required role '${role}'`,
        requiredRole: role,
        userRoles: req.user.roles,
      });
      return;
    }

    next();
  };
}
