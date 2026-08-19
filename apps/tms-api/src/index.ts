import express from 'express';
import cors from 'cors';
import { PRODUCT_PORTS, ApiHealthResponse } from '@corporate-sso/shared-types';
import { requireAuth } from './auth/middleware.js';
import ticketsRouter from './routes/tickets.js';
import { userRouter } from './routes/user.js';
import { inviteRouter } from './routes/invite.js';

const app = express();
const port = PRODUCT_PORTS.TMS_API;

app.use(cors());
app.use(express.json());

// Public health check
app.get('/health', (_req, res) => {
  const health: ApiHealthResponse = {
    status: 'ok',
    app: 'TMS Backend API',
    port,
    timestamp: new Date().toISOString(),
  };
  res.json(health);
});

// Authenticated user profile identity from Keycloak token
app.get('/api/me', requireAuth, (req, res) => {
  res.json({
    authenticated: true,
    user: req.user,
  });
});

// Protected tickets router
app.use('/api/tickets', requireAuth, ticketsRouter);

// User identity mapping router
app.use('/api/user', userRouter);

// Team invitation router
app.use('/api/invite', inviteRouter);

app.listen(port, () => {
  console.log(`[TMS API] Server running on http://localhost:${port}`);
});
