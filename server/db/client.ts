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

export const pool = new pg.Pool({
  connectionString: resolved.url,
  max: process.env.VERCEL ? 3 : 10,
});
export const db = drizzle(pool, { schema });
export { schema };
