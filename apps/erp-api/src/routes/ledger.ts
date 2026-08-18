import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../auth/middleware.js';

export interface LedgerEntry {
  id: string;
  account: string;
  description: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  department: string;
  approvedBy: string;
  postedAt: string;
}

const ledger: LedgerEntry[] = [
  {
    id: 'erp-l1',
    account: 'GL-1040 (IT Infra)',
    description: 'AWS Production Cloud Compute & DB Cluster',
    amount: 14250.00,
    type: 'DEBIT',
    department: 'Engineering',
    approvedBy: 'charlie',
    postedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'erp-l2',
    account: 'GL-2100 (Licensing)',
    description: 'Keycloak SSO Enterprise Support & SLAs',
    amount: 8500.00,
    type: 'DEBIT',
    department: 'Security',
    approvedBy: 'charlie',
    postedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'erp-l3',
    account: 'GL-4000 (Revenue)',
    description: 'Q3 Enterprise LMS Platform Licensing',
    amount: 95000.00,
    type: 'CREDIT',
    department: 'Operations',
    approvedBy: 'Executive Team',
    postedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

export const ledgerRouter = Router();

// General Ledger routes require authentication AND the erp-admin role
ledgerRouter.use(requireAuth);
ledgerRouter.use(requireRole('erp-admin'));

ledgerRouter.get('/', (req: Request, res: Response) => {
  res.json({
    ledger,
    totalEntries: ledger.length,
    auditedBy: req.user?.username,
  });
});

ledgerRouter.post('/', (req: Request, res: Response) => {
  const { account, description, amount, type, department } = req.body;

  if (!description || !amount) {
    res.status(400).json({
      error: 'BadRequest',
      message: 'Description and amount are required.',
    });
    return;
  }

  const newEntry: LedgerEntry = {
    id: `erp-l-${Date.now()}`,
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
