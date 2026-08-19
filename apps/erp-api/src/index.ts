import express, { Request, Response } from 'express';
import cors from 'cors';
import { PRODUCT_PORTS, ApiHealthResponse } from '@corporate-sso/shared-types';
import { requireAuth } from './auth/middleware.js';
import { requisitionsRouter } from './routes/requisitions.js';
import { ledgerRouter } from './routes/ledger.js';
import { userRouter } from './routes/user.js';
import { inviteRouter } from './routes/invite.js';


const app = express();
const PORT = Number(process.env.PORT) || PRODUCT_PORTS.ERP_API;

app.use(cors({
  origin: ['http://localhost:6003', 'http://localhost:6001', 'http://localhost:6002', 'http://localhost:6004'],
  credentials: true,
}));
app.use(express.json());

// Public health check
app.get('/health', (_req: Request, res: Response) => {
  const health: ApiHealthResponse = {
    status: 'ok',
    app: 'ERP API',
    port: PORT,
    timestamp: new Date().toISOString(),
  };
  res.json(health);
});

// Authenticated user profile identity from JWT claims
app.get('/api/me', requireAuth, (_req: Request, res: Response) => {
  res.json({
    authenticated: true,
    user: _req.user,
  });
});

// Requisitions routes (authenticated for any corporate employee)
app.use('/api/requisitions', requisitionsRouter);

// Financial General Ledger routes (requires erp-admin role)
app.use('/api/ledger', ledgerRouter);

// User identity mapping routes
app.use('/api/user', userRouter);

// Team invitation routes
app.use('/api/invite', inviteRouter);


// Global 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'NotFound',
    message: `Cannot ${req.method} ${req.path}`,
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[ERP API] Server listening on http://localhost:${PORT}`);
  });
}

export default app;

