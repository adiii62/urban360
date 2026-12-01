import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './db.js';
import { authMiddleware } from './auth.js';
import { sseHandler } from './events.js';

import stateRouter from './routes/state.js';
import authRouter from './routes/auth.js';
import assetsRouter from './routes/assets.js';
import complaintsRouter from './routes/complaints.js';
import workOrdersRouter from './routes/workOrders.js';
import importBatchesRouter from './routes/importBatches.js';
import settingsRouter from './routes/settings.js';
import adminRouter from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3001;
const app = express();

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(authMiddleware);

// Mount API routes
app.use('/api/state', stateRouter);
app.use('/api/auth', authRouter);
app.use('/api/assets', assetsRouter);
app.use('/api/complaints', complaintsRouter);
app.use('/api/work-orders', workOrdersRouter);
app.use('/api/import-batches', importBatchesRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/admin', adminRouter);
app.get('/api/events', sseHandler);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    municipality: 'Raigarh Municipal Corporation (RMC)',
    pilot: 'Ward 01–04 Live Sync'
  });
});

// Serve frontend static build if dist exists
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), err => {
    if (err) next();
  });
});

// Boot server
async function start() {
  await initDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Urban360 Server] Municipal Backend API live on http://0.0.0.0:${PORT}`);
  });
}

start().catch(err => {
  console.error('[Urban360 Server] Fatal startup error:', err);
  process.exit(1);
});
