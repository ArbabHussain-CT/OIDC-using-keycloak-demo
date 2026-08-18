import { Router, Request, Response } from 'express';
import { requireAuth } from '../auth/middleware.js';
import { tickets } from './tickets.js';

export const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/profile', (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized', message: 'No authenticated user found' });
    return;
  }

  // Domain records mapped to this Keycloak user
  const userTickets = tickets.filter(
    (t) =>
      t.requester.toLowerCase() === user.username.toLowerCase() ||
      t.requesterId === user.id ||
      t.assignedTo.toLowerCase().includes(user.username.toLowerCase())
  );

  res.json({
    keycloakIdentity: {
      sub: user.id,
      username: user.username,
      email: user.email,
      roles: user.roles,
    },
    productDomain: {
      serviceName: 'TMS',
      localDatabaseStrategy: 'Foreign key correlated to Keycloak UUID sub and username (no local passwords)',
      mappedRecordsCount: userTickets.length,
      userRecords: userTickets,
      summary: `User "${user.username}" identified via Keycloak subject "${user.id}". Associated with ${userTickets.length} service tickets.`,
    },
  });
});
