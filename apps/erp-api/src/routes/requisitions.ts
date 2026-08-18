import { Router, Request, Response } from 'express';
import { requireAuth } from '../auth/middleware.js';

export interface Requisition {
  id: string;
  poNumber: string;
  title: string;
  department: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  vendor: string;
  requester: string;
  requesterId?: string;
  createdAt: string;
}

export const requisitions: Requisition[] = [

  {
    id: 'erp-req-1',
    poNumber: 'PO-8942',
    title: 'Q3 Engineering Workstation Upgrades',
    department: 'Engineering',
    amount: 18400.00,
    status: 'APPROVED',
    vendor: 'Dell Technologies',
    requester: 'alice',
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: 'erp-req-2',
    poNumber: 'PO-9015',
    title: 'Annual Cybersecurity Compliance Audit',
    department: 'Security',
    amount: 6500.00,
    status: 'PENDING',
    vendor: 'InfoSec Auditors Ltd',
    requester: 'alice',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'erp-req-3',
    poNumber: 'PO-9102',
    title: 'High-Density Datacenter Fiber Switches',
    department: 'Operations',
    amount: 24300.00,
    status: 'APPROVED',
    vendor: 'Cisco Systems',
    requester: 'charlie',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
];

export const requisitionsRouter = Router();

// All requisition routes require valid Keycloak authentication
requisitionsRouter.use(requireAuth);

requisitionsRouter.get('/', (req: Request, res: Response) => {
  res.json({
    requisitions,
    total: requisitions.length,
    requestedBy: req.user?.username,
  });
});

requisitionsRouter.post('/', (req: Request, res: Response) => {
  const { title, department, amount, vendor } = req.body;

  if (!title || !amount) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Requisition title and amount are required.',
    });
    return;
  }

  const newRequisition: Requisition = {
    id: `erp-req-${Date.now()}`,
    poNumber: `PO-${Math.floor(1000 + Math.random() * 9000)}`,
    title,
    department: department || 'Operations',
    amount: parseFloat(amount) || 0,
    status: 'PENDING',
    vendor: vendor || 'Corporate Procurement',
    requester: req.user?.username || 'unknown',
    requesterId: req.user?.id,
    createdAt: new Date().toISOString(),
  };

  requisitions.unshift(newRequisition);

  res.status(201).json({
    message: 'Purchase requisition submitted successfully',
    requisition: newRequisition,
  });
});
