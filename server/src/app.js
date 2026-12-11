import cors from 'cors';
import express from 'express';
import applicationRoutes from './routes/applications.js';
import { errorHandler, notFound } from './middleware/errors.js';

// Kept separate from index.js so tests can use the app without opening a real port.
export function createApp({ clientOrigin = 'http://localhost:5173' } = {}) {
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/applications', applicationRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
