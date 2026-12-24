import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { sql } from 'drizzle-orm';
import { databaseConfig, db } from './db/client.js';
import { authRouter } from './routes/auth.js';
import { membershipRouter } from './routes/membership.js';
import { memberRouter } from './routes/member.js';
import { adminRouter } from './routes/admin.js';
import { adminContentRouter } from './routes/adminContent.js';
import { contentRouter } from './routes/content.js';
import { photosRouter } from './routes/photos.js';
import { ensureServerReady } from './lib/databaseSetup.js';
import { uploadsDir } from './lib/uploads.js';

/**
 * Builds the complete Express application (API + optional local SPA serving).
 * Shared by the local server (`server/index.ts`) and the Vercel serverless
 * function (`api/index.ts`).
 */
export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Legacy locally stored uploads remain available during development.
  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', fallthrough: true }));

  // Health check reports a sanitized diagnostic without exposing secrets.
  app.get('/api/health', async (_req, res) => {
    const migrationsJournal = path.resolve(
      process.cwd(),
      'server/db/migrations/meta/_journal.json'
    );
    try {
      await ensureServerReady();
      await db.execute(sql`select 1`);
      res.json({ ok: true, databaseConfigured: databaseConfig.configured });
    } catch (error: unknown) {
      console.error('[api] Health check failed:', error);
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : 'INIT_FAILED';
      res.status(503).json({
        ok: false,
        error: 'Database unavailable.',
        code,
        databaseConfigured: databaseConfig.configured,
        databaseEnv: databaseConfig.source,
        migrationsPresent: fs.existsSync(migrationsJournal),
      });
    }
  });

  // Ensure migrations and bootstrap records are ready before any other API
  // request, including on serverless cold starts.
  app.use('/api', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      await ensureServerReady();
      next();
    } catch (error: unknown) {
      console.error('[api] Database initialization failed:', error);
      res.status(503).json({
        error: 'The service database is not ready yet. Please try again shortly.',
      });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api/membership', membershipRouter);
  app.use('/api/member', memberRouter);
  app.use('/api/content', contentRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/admin', adminContentRouter);
  app.use('/api/photos', photosRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Single-server production/local preview: serve the built SPA if it exists.
  // On Vercel, static files are served by the CDN before requests hit the API
  // function, so this is skipped there.
  const distDir = path.resolve(process.cwd(), 'dist');
  if (!process.env.VERCEL && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return;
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

  return app;
}
