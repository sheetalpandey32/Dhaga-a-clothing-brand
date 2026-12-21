import env from './config/env.js';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/product.js';
import categoryRoutes from './routes/category.js';
import orderRoutes from './routes/order.js';
import { arcjetMiddleware } from './lib/arcjet.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';

const app = express();


app.disable('x-powered-by');
if (env.isProd) app.set('trust proxy', 1); // correct client IPs / secure cookies behind a proxy

app.use(
  cors({
    origin(origin, cb) {
      // allow non-browser clients (no Origin header) and the configured frontend(s)
      if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  })
);
// Block changes sent from other websites (CSRF). CORS alone does not stop form posts.
app.use((req, res, next) => {
  const { origin } = req.headers;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin && !env.corsOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: 'Forbidden origin' });
  }
  next();
});
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

app.use('/upload', express.static('upload'));

app.use(arcjetMiddleware);

app.use('/api/user', authRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/product', productRoutes);
app.use('/api/order', orderRoutes);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(env.port, () => {
  console.log(`✅ API running on http://localhost:${env.port} (${env.isProd ? 'production' : 'development'})`);
  console.log(`   CORS origins: ${env.corsOrigins.join(', ')}`);
});

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};
// Arcjet keeps an HTTP/2 connection open. When the network drops it, Node raises an
// 'error' event nobody listens to, which would stop the whole API. Ignore only that case.
process.on('uncaughtException', (error) => {
  if (error?.code === 'ECONNRESET') {
    console.warn('Network connection was reset (Arcjet or another service). The API keeps running.');
    return;
  }
  console.error(error);
  process.exit(1);
});

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export default app;