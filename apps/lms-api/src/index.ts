import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ApiHealthResponse, PRODUCT_PORTS } from '@corporate-sso/shared-types';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || PRODUCT_PORTS.LMS_API;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  const response: ApiHealthResponse = {
    status: 'ok',
    app: 'corporate-lms-api',
    port: PORT,
    timestamp: new Date().toISOString(),
  };
  res.json(response);
});

app.get('/', (_req, res) => {
  res.json({
    name: 'Corporate LMS API',
    version: '1.0.0',
    port: PORT,
    endpoints: ['/health', '/me', '/courses'],
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[LMS API] Running on http://localhost:${PORT}`);
  });
}

export default app;
