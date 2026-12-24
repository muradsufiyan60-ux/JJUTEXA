import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';

const connectionString =
  process.env.DATABASE_URL ?? 'postgres://jjutexa:jjutexa_dev@127.0.0.1:5433/jjutexa';

export const pool = new pg.Pool({ connectionString, max: 10 });
export const db = drizzle(pool, { schema });
export { schema };
