import { Router, Request, Response } from 'express';
import { requireAuth } from '../auth/middleware.js';
import { requisitions } from './requisitions.js';

export const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/profile', (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized', message: 'No authenticated user found' });
    return;
  }

  // Domain records mapped to this Keycloak user
  const userReqs = requisitions.filter(
    (r) => r.requester.toLowerCase() === user.username.toLowerCase() || r.requesterId === user.id
  );

  res.json({
    keycloakIdentity: {
      sub: user.id,
      username: user.username,
      email: user.email,
      roles: user.roles,
    },
    productDomain: {
      serviceName: 'ERP',
      localDatabaseStrategy: 'Foreign key correlated to Keycloak UUID sub and username (no local passwords)',
      mappedRecordsCount: userReqs.length,
      userRecords: userReqs,
      summary: `User "${user.username}" identified via Keycloak subject "${user.id}". Associated with ${userReqs.length} purchase requisitions.`,
    },
  });
});
