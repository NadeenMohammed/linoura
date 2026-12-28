import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './_config/env.js';
import apiRoutes from './_routes/api.js';
import adminRoutes from './_routes/adminRoutes.js';
import { errorHandler, notFoundHandler } from './_middleware/errorHandler.js';

const app = express();

// Security & Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || origin === env.clientUrl || env.nodeEnv === 'development' || process.env.VERCEL) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Static uploads for local storage provider
app.use('/uploads', express.static(env.uploadDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'LINOURA API', storage: env.storageProvider });
});

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api', apiRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`LINOURA API server listening on http://localhost:${env.port}`);
  });
}

export default app;
