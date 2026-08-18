import { Router, Request, Response } from 'express';
import { requireRole } from '../auth/middleware.js';

export interface Ticket {
  id: string;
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
  {
    id: 'tms-t1',
    title: 'VPN Gateway Latency & DNS Resolution',
    category: 'Network',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    requester: 'alice',
    requesterId: 'alice-sub-id',
    assignedTo: 'NetOps Team',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'tms-t2',
    title: 'Keycloak SSO Token Expiration Sync',
    category: 'Security',
    priority: 'URGENT',
    status: 'OPEN',
    requester: 'bob',
    requesterId: 'bob-sub-id',
    assignedTo: 'Security Team',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'tms-t3',
    title: 'Developer Workstation Linux Provisioning',
    category: 'Hardware',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    requester: 'charlie',
    requesterId: 'charlie-sub-id',
    assignedTo: 'IT Helpdesk',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
];

export const tickets: Ticket[] = [...initialTickets];


const router = Router();

// GET /api/tickets - Authenticated ticket list
router.get('/', (req: Request, res: Response) => {
  res.json({
    count: tickets.length,
    requestedBy: req.user?.username,
    tickets,
  });
});

// POST /api/tickets - Create ticket (Any authenticated corporate user)
router.post('/', (req: Request, res: Response) => {
  const { title, category = 'General Support', priority = 'MEDIUM' } = req.body;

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
