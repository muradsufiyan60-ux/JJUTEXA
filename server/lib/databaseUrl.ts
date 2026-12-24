const URL_ENV_KEYS = [
  'DATABASE_URL',
  'POSTGRES_URL',
  'POSTGRES_PRISMA_URL',
  'DATABASE_URL_UNPOOLED',
  'POSTGRES_URL_NON_POOLING',
] as const;

export const LOCAL_DATABASE_URL =
  'postgres://jjutexa:jjutexa_dev@127.0.0.1:5433/jjutexa';

export interface ResolvedDatabase {
  url: string;
  configured: boolean;
  /** Name of the environment variable that supplied the connection. */
  source: string | null;
}

/**
 * Resolves the PostgreSQL connection string from the common Vercel/Neon/
 * Supabase environment variable names so connecting a database in the Vercel
 * dashboard works without manually duplicating it as DATABASE_URL.
 */
export function resolveDatabaseUrl(): ResolvedDatabase {
  for (const key of URL_ENV_KEYS) {
    const value = process.env[key]?.trim();
    if (value) {
      return { url: value, configured: true, source: key };
    }
  }

  const host = (process.env.POSTGRES_HOST || process.env.PGHOST || '').trim();
  const user = (
    process.env.POSTGRES_USER ||
    process.env.POSTGRES_USERNAME ||
    process.env.PGUSER ||
    ''
  ).trim();
  const password =
    process.env.POSTGRES_PASSWORD || process.env.PGPASSWORD || '';
  const database = (
    process.env.POSTGRES_DATABASE ||
    process.env.POSTGRES_DB ||
    process.env.PGDATABASE ||
    ''
  ).trim();
  const port = (
    process.env.POSTGRES_PORT ||
    process.env.PGPORT ||
    '5432'
  ).trim();

  if (host && user && password && database) {
    const encodedUser = encodeURIComponent(user);
    const encodedPassword = encodeURIComponent(password);
    const remote = host !== '127.0.0.1' && host !== 'localhost';
    const query = remote ? '?sslmode=require' : '';
    return {
      url: `postgres://${encodedUser}:${encodedPassword}@${host}:${port}/${encodeURIComponent(database)}${query}`,
      configured: true,
      source: 'POSTGRES_HOST',
    };
  }

  return { url: LOCAL_DATABASE_URL, configured: false, source: null };
}
