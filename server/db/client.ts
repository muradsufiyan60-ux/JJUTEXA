import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';
import { resolveDatabaseUrl } from '../lib/databaseUrl.js';

const resolved = resolveDatabaseUrl();

export const databaseConfig = {
  configured: resolved.configured,
  source: resolved.source,
};

function normalizeDatabaseUrl(url: string): string {
  if (!/sslmode=require/.test(url) || url.includes('uselibpqcompat')) {
    return url;
  }
  // Newer pg treats sslmode=require like verify-full. Ask for libpq
  // semantics instead so Neon/Supabase connections work.
  return url.replace('sslmode=require', 'sslmode=require&uselibpqcompat=true');
}

export const pool = new pg.Pool({
  connectionString: normalizeDatabaseUrl(resolved.url),
  max: process.env.VERCEL ? 3 : 10,
  connectionTimeoutMillis: 10000,
  // Fail fast instead of hanging the serverless function for 300s.
  options: '-c statement_timeout=10000',
});
export const db = drizzle(pool, { schema });
export { schema };
