import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../auth/middleware.js';

export interface Course {
  id: string;
  title: string;
  category: string;
  duration: string;
  studentsCount: number;
  createdBy: string;
  createdAt: string;
}

const courses: Course[] = [
  {
    id: 'lms-c1',
    title: 'Corporate Information Security 2026',
    category: 'Security',
    duration: '2 hours',
    studentsCount: 48,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lms-c2',
    title: 'Enterprise Keycloak SSO Architecture',
    category: 'Engineering',
    duration: '4 hours',
    studentsCount: 29,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lms-c3',
    title: 'Executive Strategic Leadership',
    category: 'Leadership',
    duration: '6 hours',
    studentsCount: 14,
    createdBy: 'system',
    createdAt: new Date().toISOString(),
  },
];

const router = Router();

// GET /api/courses - Authenticated (requires any valid user token)
router.get('/', requireAuth, (req: Request, res: Response) => {
  res.json({
    app: 'corporate-lms-api',
    user: req.user,
    courses,
    count: courses.length,
  });
});

// POST /api/courses - Admin restricted (requires lms-admin role)
router.post('/', requireAuth, requireRole('lms-admin'), (req: Request, res: Response) => {
  const { title, category, duration } = req.body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Field "title" is required and must be a non-empty string',
    });
    return;
  }

  const newCourse: Course = {
    id: `lms-c-${Date.now()}`,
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
