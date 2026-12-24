import 'dotenv/config';
import { pool } from './client';
import { ensureDemoStudentCredentials, seedDemoApplications } from './seed';
import { ensureStandardCardsForApprovedApplications } from '../lib/standardCard';
import { ensureInitialAdminAccount } from '../lib/adminAccounts';

const count = await seedDemoApplications();
const credentials = await ensureDemoStudentCredentials();
const cards = await ensureStandardCardsForApprovedApplications();
const admins = await ensureInitialAdminAccount();
console.log(
  `[seed] Ensured ${count} demo membership applications, ${credentials} demo passwords, ${cards} standard digital ID card(s) and ${admins} initial administrator account(s).`
);
await pool.end();
