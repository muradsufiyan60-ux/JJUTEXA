import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { pool } from '../db/client.js';
import * as schema from '../db/schema.js';
import { ensureInitialAdminAccount } from './adminAccounts.js';
import { ensureContentSeeded } from './content.js';
import { ensureStandardCardsForApprovedApplications } from './standardCard.js';
import { ensureDemoStudentCredentials, seedDemoApplications } from '../db/seed.js';

/**
 * Advisory lock key so concurrent serverless cold starts never race to run
 * the same database migration.
 */
const MIGRATION_LOCK_ID = 728394651;

let readyPromise: Promise<void> | null = null;

async function initialize(): Promise<void> {
  const migrationsFolder = path.resolve(process.cwd(), 'server/db/migrations');
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_ID]);
    try {
      await migrate(drizzle(client, { schema }), { migrationsFolder });
    } finally {
      await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_ID]);
    }
  } finally {
    client.release();
  }

  // Backfill passwords for seeded demo students and standard digital IDs for
  // members approved before auto-issuance existed.
  const admins = await ensureInitialAdminAccount();
  const demoRecords = await seedDemoApplications();
  const contentSeeded = await ensureContentSeeded();
  const passwords = await ensureDemoStudentCredentials();
  const issued = await ensureStandardCardsForApprovedApplications();
  if (admins > 0) {
    console.log('[api] Bootstrapped the initial database administrator account.');
  }
  if (demoRecords > 0) {
    console.log(`[api] Seeded ${demoRecords} demo membership record(s).`);
  }
  if (contentSeeded) {
    console.log('[api] Seeded initial website content into PostgreSQL.');
  }
  if (passwords > 0) {
    console.log(`[api] Prepared password login for ${passwords} demo student record(s).`);
  }
  if (issued > 0) {
    console.log(`[api] Issued ${issued} standard digital ID card(s) for approved members.`);
  }
}

/**
 * Brings the database up to date and ensures bootstrap records exist. Safe to
 * call concurrently: the work runs once per process and failures are retried
 * on the next call.
 */
export function ensureServerReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = initialize().catch((error: unknown) => {
      console.error('[api] Database initialization failed:', error);
      readyPromise = null;
      throw error;
    });
  }
  return readyPromise;
}
