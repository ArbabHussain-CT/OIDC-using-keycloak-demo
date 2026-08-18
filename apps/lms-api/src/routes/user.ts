import { Router, Request, Response } from 'express';
import { requireAuth } from '../auth/middleware.js';

export const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/profile', (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized', message: 'No authenticated user found' });
    return;
  }

  // Domain records mapped to this Keycloak Subject UUID
  const mappedCourses = [
    {
      courseId: 'lms-101',
      title: 'Enterprise Single Sign-On (SSO) Architecture with Keycloak',
      progress: user.username === 'alice' ? 85 : 40,
      status: 'IN_PROGRESS',
      enrolledAt: '2026-01-15T09:00:00.000Z',
    },
    {
      courseId: 'lms-102',
      title: 'OAuth 2.0 & OpenID Connect Deep Dive',
      progress: user.username === 'alice' ? 100 : 75,
      status: user.username === 'alice' ? 'COMPLETED' : 'IN_PROGRESS',
      enrolledAt: '2026-01-20T10:30:00.000Z',
    },
  ];

  res.json({
    keycloakIdentity: {
      sub: user.id,
      username: user.username,
      email: user.email,
      roles: user.roles,
    },
    productDomain: {
      serviceName: 'LMS',
      localDatabaseStrategy: 'Foreign key correlated to Keycloak UUID sub (no local passwords)',
      mappedRecordsCount: mappedCourses.length,
      userRecords: mappedCourses,
      summary: `User "${user.username}" identified via Keycloak subject "${user.id}". Enrolled in ${mappedCourses.length} courses.`,
    },
  });
});
