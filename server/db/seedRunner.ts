import 'dotenv/config';
import { pool } from './client';
import { ensureDemoStudentCredentials, seedDemoApplications } from './seed';
import { ensureStandardCardsForApprovedApplications } from '../lib/standardCard';

const count = await seedDemoApplications();
const credentials = await ensureDemoStudentCredentials();
const cards = await ensureStandardCardsForApprovedApplications();
console.log(
  `[seed] Ensured ${count} demo membership applications, ${credentials} demo passwords and ${cards} standard digital ID card(s).`
);
await pool.end();
