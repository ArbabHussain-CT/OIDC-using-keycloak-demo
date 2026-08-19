import { Router, Request, Response } from 'express';
import { requireAuth, requireRole, requireTenantAccess } from '../auth/middleware.js';

export interface LedgerEntry {
  id: string;
  tenantId: string;
  account: string;
  description: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  department: string;
  approvedBy: string;
  postedAt: string;
}

const ledger: LedgerEntry[] = [
  // Acme Corporation Ledger (org_acme_101)
  {
    id: 'erp-l1',
    tenantId: 'org_acme_101',
    account: 'GL-1040 (IT Infra)',
    description: 'Acme AWS Production Cloud Compute & DB Cluster',
    amount: 14250.00,
    type: 'DEBIT',
    department: 'Engineering',
    approvedBy: 'alice',
    postedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'erp-l2',
    tenantId: 'org_acme_101',
    account: 'GL-4000 (Revenue)',
    description: 'Acme Q3 Enterprise LMS Platform Licensing',
    amount: 95000.00,
    type: 'CREDIT',
    department: 'Operations',
    approvedBy: 'Executive Team',
    postedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },

  // Beta Dynamics LLC Ledger (org_beta_202)
  {
    id: 'erp-l3',
    tenantId: 'org_beta_202',
    account: 'GL-2100 (Licensing)',
    description: 'Beta Dynamics SaaS Subscription Bundle',
    amount: 3200.00,
    type: 'DEBIT',
    department: 'Operations',
    approvedBy: 'bob',
    postedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'erp-l4',
    tenantId: 'org_beta_202',
    account: 'GL-4000 (Revenue)',
    description: 'Beta Dynamics Client Consulting Retainer',
    amount: 28000.00,
    type: 'CREDIT',
    department: 'Consulting',
    approvedBy: 'bob',
    postedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  },

  // Personal Workspace Ledger (personal_alice_999)
  {
    id: 'erp-l5',
    tenantId: 'personal_alice_999',
    account: 'GL-Solo (Income)',
    description: 'Freelance Architectural Consultation Invoice #108',
    amount: 4500.00,
    type: 'CREDIT',
    department: 'Consulting',
    approvedBy: 'alice',
    postedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
];

export const ledgerRouter = Router();

// General Ledger routes require authentication, erp-admin role, and scope by X-Tenant-ID
ledgerRouter.use(requireAuth);
ledgerRouter.use(requireRole('erp-admin'));
ledgerRouter.use(requireTenantAccess());

ledgerRouter.get('/', (req: Request, res: Response) => {
  const tenantId = (req.headers['x-tenant-id'] as string) || req.tenantId || 'org_acme_101';
  const tenantLedger = ledger.filter((l) => l.tenantId === tenantId);

  res.json({
    tenantId,
    ledger: tenantLedger,
    totalEntries: tenantLedger.length,
    auditedBy: req.user?.username,
  });
});

ledgerRouter.post('/', (req: Request, res: Response) => {
  const { account, description, amount, type, department } = req.body;
  const tenantId = (req.headers['x-tenant-id'] as string) || 'org_acme_101';

  if (!description || !amount) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Description and amount are required.',
    });
    return;
  }

  const newEntry: LedgerEntry = {
    id: `erp-l-${Date.now()}`,
    tenantId,
    account: account || 'GL-5200 (Operations)',
    description,
    amount: parseFloat(amount) || 0,
    type: type === 'CREDIT' ? 'CREDIT' : 'DEBIT',
    department: department || 'Finance',
    approvedBy: req.user?.username || 'controller',
    postedAt: new Date().toISOString(),
  };

  ledger.unshift(newEntry);

  res.status(201).json({
    message: 'General Ledger entry posted successfully',
    entry: newEntry,
  });
});
