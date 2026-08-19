import { Router, Request, Response } from 'express';
import { requireAuth, requireRole, requireTenantAccess } from '../auth/middleware.js';

export interface Course {
  id: string;
  tenantId: string;
  title: string;
  category: string;
  duration: string;
  studentsCount: number;
  createdBy: string;
  createdAt: string;
}

const courses: Course[] = [
  // Acme Corporation Courses (B2B Org Admin)
  {
    id: 'lms-c1',
    tenantId: 'org_acme_101',
    title: 'Acme Enterprise Security & ISO 27001',
    category: 'Security',
    duration: '2 hours',
    studentsCount: 148,
    createdBy: 'alice',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lms-c2',
    tenantId: 'org_acme_101',
    title: 'Enterprise Keycloak SSO & Multi-Tenancy Architecture',
    category: 'Engineering',
    duration: '4 hours',
    studentsCount: 89,
    createdBy: 'alice',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lms-c3',
    tenantId: 'org_acme_101',
    title: 'Acme Executive Strategic Leadership 2026',
    category: 'Leadership',
    duration: '6 hours',
    studentsCount: 34,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
  },

  // Beta Dynamics LLC Courses (B2B Member)
  {
    id: 'lms-c4',
    tenantId: 'org_beta_202',
    title: 'Beta Dynamics Cloud Infrastructure & Kubernetes',
    category: 'Cloud',
    duration: '5 hours',
    studentsCount: 42,
    createdBy: 'bob',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lms-c5',
    tenantId: 'org_beta_202',
    title: 'Beta Operations & Client Delivery Playbook',
    category: 'Operations',
    duration: '3 hours',
    studentsCount: 19,
    createdBy: 'bob',
    createdAt: new Date().toISOString(),
  },

  // Personal Workspace Courses (B2C Solo)
  {
    id: 'lms-c6',
    tenantId: 'personal_alice_999',
    title: 'Solo Freelancer Full-Stack Mastery',
    category: 'Personal Dev',
    duration: '10 hours',
    studentsCount: 1,
    createdBy: 'alice',
    createdAt: new Date().toISOString(),
  },
];

const router = Router();

// GET /api/courses - Authenticated (scoped by X-Tenant-ID and authorized tenant membership)
router.get('/', requireAuth, requireTenantAccess(), (req: Request, res: Response) => {
  const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';
  const tenantCourses = courses.filter((c) => c.tenantId === tenantId);

  res.json({
    app: 'corporate-lms-api',
    tenantId,
    user: req.user,
    courses: tenantCourses,
    count: tenantCourses.length,
  });
});

// POST /api/courses - Admin restricted (requires lms-admin role and tenant access)
router.post('/', requireAuth, requireRole('lms-admin'), requireTenantAccess(), (req: Request, res: Response) => {
  const { title, category, duration } = req.body;
  const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';

  if (!title || typeof title !== 'string' || !title.trim()) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Field "title" is required and must be a non-empty string',
    });
    return;
  }

  const newCourse: Course = {
    id: `lms-c-${Date.now()}`,
    tenantId,
    title: title.trim(),
    category: (category && typeof category === 'string' ? category.trim() : 'Engineering'),
    duration: (duration && typeof duration === 'string' ? duration.trim() : '3 hours'),
    studentsCount: 0,
    createdBy: req.user?.username || 'unknown',
    createdAt: new Date().toISOString(),
  };

  courses.unshift(newCourse);

  res.status(201).json({
    message: 'Course successfully published',
    course: newCourse,
  });
});

export default router;
