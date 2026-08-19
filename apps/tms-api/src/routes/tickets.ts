import { Router, Request, Response } from 'express';
import { requireAuth, requireRole, requireTenantAccess } from '../auth/middleware.js';

export interface Ticket {
  id: string;
  tenantId: string;
  title: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  requester: string;
  requesterId: string;
  assignedTo: string;
  createdAt: string;
  updatedAt?: string;
}

const initialTickets: Ticket[] = [
  // Acme Corporation Tickets
  {
    id: 'tms-t1',
    tenantId: 'org_acme_101',
    title: 'Acme Enterprise VPN Gateway Latency & DNS',
    category: 'Network',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    requester: 'alice',
    requesterId: 'alice-sub-id',
    assignedTo: 'Acme NetOps Team',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'tms-t2',
    tenantId: 'org_acme_101',
    title: 'Acme SSO Multi-Tenant Token Expiration Sync',
    category: 'Security',
    priority: 'URGENT',
    status: 'OPEN',
    requester: 'alice',
    requesterId: 'alice-sub-id',
    assignedTo: 'Security Team',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },

  // Beta Dynamics LLC Tickets
  {
    id: 'tms-t3',
    tenantId: 'org_beta_202',
    title: 'Beta Dynamics AWS VPC Peering & Firewall',
    category: 'Cloud',
    priority: 'HIGH',
    status: 'OPEN',
    requester: 'bob',
    requesterId: 'bob-sub-id',
    assignedTo: 'Beta Cloud Team',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'tms-t4',
    tenantId: 'org_beta_202',
    title: 'Beta Client Portal SSL Certificate Rotation',
    category: 'Security',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    requester: 'bob',
    requesterId: 'bob-sub-id',
    assignedTo: 'IT Helpdesk',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },

  // Personal Workspace Tickets
  {
    id: 'tms-t5',
    tenantId: 'personal_alice_999',
    title: 'Personal Workspace Domain DNS Setup',
    category: 'Personal DNS',
    priority: 'LOW',
    status: 'RESOLVED',
    requester: 'alice',
    requesterId: 'alice-sub-id',
    assignedTo: 'Self',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
];

export const tickets: Ticket[] = [...initialTickets];

const router = Router();

// Apply auth to tickets router
router.use(requireAuth);

// GET /api/tickets - Authenticated ticket list scoped by X-Tenant-ID
router.get('/', requireTenantAccess(), (req: Request, res: Response) => {
  const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';
  const tenantTickets = tickets.filter((t) => t.tenantId === tenantId);

  res.json({
    tenantId,
    count: tenantTickets.length,
    requestedBy: req.user?.username,
    tickets: tenantTickets,
  });
});

// POST /api/tickets - Create ticket
router.post('/', requireTenantAccess(), (req: Request, res: Response) => {
  const { title, category = 'General Support', priority = 'MEDIUM' } = req.body;
  const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';

  if (!title || typeof title !== 'string' || !title.trim()) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Ticket title is required',
    });
    return;
  }

  const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
  const sanitizedPriority = validPriorities.includes(priority) ? priority : 'MEDIUM';

  const newTicket: Ticket = {
    id: `tms-t-${Date.now()}`,
    tenantId,
    title: title.trim(),
    category: String(category).trim(),
    priority: sanitizedPriority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT',
    status: 'OPEN',
    requester: req.user?.username || 'unknown',
    requesterId: req.user?.id || '',
    assignedTo: 'Unassigned (Triage Queue)',
    createdAt: new Date().toISOString(),
  };

  tickets.unshift(newTicket);

  res.status(201).json({
    message: 'Ticket created successfully',
    ticket: newTicket,
  });
});

// PATCH /api/tickets/:id/dispatch - Dispatch & SLA queue management (Requires tms-admin)
router.patch('/:id/dispatch', requireRole('tms-admin'), (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, priority, assignedTo } = req.body;

  const ticketIndex = tickets.findIndex((t) => t.id === id);
  if (ticketIndex === -1) {
    res.status(404).json({
      error: 'NotFound',
      message: `Ticket with ID '${id}' not found`,
    });
    return;
  }

  const ticket = tickets[ticketIndex];
  if (status) ticket.status = status;
  if (priority) ticket.priority = priority;
  if (assignedTo) ticket.assignedTo = assignedTo;
  ticket.updatedAt = new Date().toISOString();

  res.json({
    message: 'Ticket dispatch updated successfully',
    updatedBy: req.user?.username,
    ticket,
  });
});

export default router;
