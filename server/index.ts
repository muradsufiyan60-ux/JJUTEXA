import 'dotenv/config';
import fs from 'node:fs';
import { createApp } from './app.js';
import { pool } from './db/client.js';
import { ensureServerReady } from './lib/databaseSetup.js';
import { uploadsDir } from './lib/uploads.js';

const app = createApp();
const port = Number(process.env.API_PORT ?? 4000);

fs.mkdirSync(uploadsDir, { recursive: true });

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`[api] JJUTEXA membership API listening on http://127.0.0.1:${port}`);
});

void ensureServerReady()
  .then(() => {
    console.log('[api] Database schema and bootstrap data are ready.');
  })
  .catch((error: unknown) => {
    console.warn(
      '[api] Database initialization failed; API requests will retry:',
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
