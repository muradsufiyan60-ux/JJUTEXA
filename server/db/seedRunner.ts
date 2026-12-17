import 'dotenv/config';
import { pool } from './client';
import { seedDemoApplications } from './seed';
import { ensureStandardCardsForApprovedApplications } from '../lib/standardCard';

const count = await seedDemoApplications();
const cards = await ensureStandardCardsForApprovedApplications();
console.log(
  `[seed] Ensured ${count} demo membership applications and ${cards} standard digital ID card(s).`
);
await pool.end();
