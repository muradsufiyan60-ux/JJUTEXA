import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      'postgres://jjutexa:jjutexa_dev@127.0.0.1:5433/jjutexa',
  },
  strict: true,
  verbose: true,
});
