import { Router, Request, Response } from 'express';
import { requireAuth, requireTenantAccess } from '../auth/middleware.js';

export interface Requisition {
  id: string;
  tenantId: string;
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
  // Acme Corporation Requisitions (org_acme_101)
  {
    id: 'erp-req-1',
    tenantId: 'org_acme_101',
    poNumber: 'PO-8942',
    title: 'Acme Q3 Engineering Workstation Fleet',
    department: 'Engineering',
    amount: 18400.00,
    status: 'APPROVED',
    vendor: 'Dell Technologies',
    requester: 'alice',
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: 'erp-req-2',
    tenantId: 'org_acme_101',
    poNumber: 'PO-9015',
    title: 'Acme Cybersecurity Compliance Audit',
    department: 'Security',
    amount: 6500.00,
    status: 'PENDING',
    vendor: 'InfoSec Auditors Ltd',
    requester: 'alice',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },

  // Beta Dynamics LLC Requisitions (org_beta_202)
  {
    id: 'erp-req-3',
    tenantId: 'org_beta_202',
    poNumber: 'PO-9102',
    title: 'Beta Dynamics Datacenter Fiber Switches',
    department: 'Operations',
    amount: 8300.00,
    status: 'APPROVED',
    vendor: 'Cisco Systems',
    requester: 'bob',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },

  // Personal Workspace Requisitions (personal_alice_999)
  {
    id: 'erp-req-4',
    tenantId: 'personal_alice_999',
    poNumber: 'PO-9201',
    title: 'Solo Workspace Mechanical Keyboard & 4K Monitor',
    department: 'Freelance IT',
    amount: 650.00,
    status: 'APPROVED',
    vendor: 'Keychron & LG',
    requester: 'alice',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
];

export const requisitionsRouter = Router();

// All requisition routes require valid Keycloak authentication and scope by X-Tenant-ID
requisitionsRouter.use(requireAuth);
requisitionsRouter.use(requireTenantAccess());

requisitionsRouter.get('/', (req: Request, res: Response) => {
  const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';
  const tenantRequisitions = requisitions.filter((r) => r.tenantId === tenantId);

  res.json({
    tenantId,
    requisitions: tenantRequisitions,
    total: tenantRequisitions.length,
    requestedBy: req.user?.username,
  });
});

requisitionsRouter.post('/', (req: Request, res: Response) => {
  const { title, department, amount, vendor } = req.body;
  const tenantId = (req.headers['x-tenant-id'] as string) || 'org_acme_101';

  if (!title || !amount) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Requisition title and amount are required.',
    });
    return;
  }

  const newRequisition: Requisition = {
    id: `erp-req-${Date.now()}`,
    tenantId,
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
