import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ApiHealthResponse, PRODUCT_PORTS } from '@corporate-sso/shared-types';
import { requireAuth } from './auth/middleware.js';
import courseRoutes from './routes/courses.js';
import { userRouter } from './routes/user.js';
import { inviteRouter } from './routes/invite.js';


dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || PRODUCT_PORTS.LMS_API;

app.use(cors());
app.use(express.json());

// Public health check
app.get('/health', (_req, res) => {
  const response: ApiHealthResponse = {
    status: 'ok',
    app: 'corporate-lms-api',
    port: PORT,
    timestamp: new Date().toISOString(),
  };
  res.json(response);
});

// Root metadata
app.get('/', (_req, res) => {
  res.json({
    name: 'Corporate LMS API',
    version: '1.0.0',
    port: PORT,
    endpoints: ['/health', '/api/me', '/api/courses', '/api/invite'],
  });
});

// Authenticated current user profile
app.get('/api/me', requireAuth, (req, res) => {
  res.json({
    authenticated: true,
    user: req.user,
  });
});

// Course routes
app.use('/api/courses', courseRoutes);

// Identity mapping user routes
app.use('/api/user', userRouter);

// Team invitation routes
app.use('/api/invite', inviteRouter);


if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[LMS API] Running on http://localhost:${PORT}`);
  });
}

export default app;
