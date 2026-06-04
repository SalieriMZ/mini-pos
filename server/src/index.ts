import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './db/database';
import { seed } from './db/seed';
import { categoriesRouter } from './routes/categories';
import { productsRouter }   from './routes/products';
import { salesRouter }      from './routes/sales';
import { dashboardRouter }  from './routes/dashboard';

const PORT = Number(process.env.PORT ?? 3001);

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/categories', categoriesRouter);
app.use('/api/products',   productsRouter);
app.use('/api/sales',      salesRouter);
app.use('/api/dashboard',  dashboardRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// ── Bootstrap ─────────────────────────────────────────────────────────────────
initializeDatabase();
seed();

app.listen(PORT, () => {
  console.log(`Mini-POS API corriendo en http://localhost:${PORT}`);
});

export default app;
