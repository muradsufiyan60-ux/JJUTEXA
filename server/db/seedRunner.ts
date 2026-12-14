import 'dotenv/config';
import { pool } from './client';
import { seedDemoApplications } from './seed';

const count = await seedDemoApplications();
console.log(`[seed] Ensured ${count} demo membership applications exist.`);
await pool.end();
