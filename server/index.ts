import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { sql } from 'drizzle-orm';
import { db, pool } from './db/client';
import { authRouter } from './routes/auth';
import { membershipRouter } from './routes/membership';
import { memberRouter, uploadsDir } from './routes/member';
import { adminRouter } from './routes/admin';
import { ensureStandardCardsForApprovedApplications } from './lib/standardCard';
import { ensureInitialAdminAccount } from './lib/adminAccounts';
import { ensureDemoStudentCredentials } from './db/seed';

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  try {
    await db.execute(sql`select 1`);
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false, error: 'Database unavailable.' });
  }
});

app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', fallthrough: true }));
app.use('/api/auth', authRouter);
app.use('/api/membership', membershipRouter);
app.use('/api/member', memberRouter);
app.use('/api/admin', adminRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Single-server production: serve the built SPA if it exists.
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    res.status(400).json({
      error:
        err.code === 'LIMIT_FILE_SIZE'
          ? 'That image is larger than 4 MB. Please choose a smaller photo.'
          : 'The upload could not be processed. Please try again.',
    });
    return;
  }
  const statusCode =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode?: number }).statusCode) || 500
      : 500;
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  if (statusCode >= 500) console.error('[api]', err);
  res.status(statusCode).json({ error: statusCode >= 500 ? 'Unexpected server error.' : message });
});

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`[api] JJUTEXA membership API listening on http://127.0.0.1:${port}`);
});

// Backfill passwords for seeded demo students and standard digital IDs for
// members approved before auto-issuance existed.
void (async () => {
  const admins = await ensureInitialAdminAccount();
  const passwords = await ensureDemoStudentCredentials();
  const issued = await ensureStandardCardsForApprovedApplications();
  if (admins > 0) {
    console.log('[api] Bootstrapped the initial database administrator account.');
  }
  if (passwords > 0) {
    console.log(`[api] Prepared password login for ${passwords} demo student record(s).`);
  }
  if (issued > 0) {
    console.log(`[api] Issued ${issued} standard digital ID card(s) for approved members.`);
  }
})().catch((error: unknown) => {
  console.warn(
    '[api] Could not backfill member credentials:',
    error instanceof Error ? error.message : error
  );
});

async function shutdown(signal: string) {
  console.log(`[api] ${signal} received; shutting down.`);
  server.close();
  await pool.end();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
