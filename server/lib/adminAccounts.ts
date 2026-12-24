import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { adminAccounts } from '../db/schema.js';
import { normalizeEmail } from '../../src/utils/validation.js';
import {
  getAdminPasswordPolicyError,
  hashAdminPassword,
} from './adminPassword.js';

const DEFAULT_ADMIN_EMAIL = 'jjutexa@gmail.com';
const DEFAULT_ADMIN_DISPLAY_NAME = 'JJUTEXA Administrator';

export function getInitialAdminEmail(): string {
  const configured = process.env.ADMIN_INITIAL_EMAIL?.trim();
  return normalizeEmail(configured || DEFAULT_ADMIN_EMAIL);
}

/**
 * Creates the initial database-backed administrator from environment
 * variables once. Existing accounts and duplicate emails are never overwritten
 * or duplicated. The plaintext password is only hashed and never persisted.
 */
export async function ensureInitialAdminAccount(): Promise<number> {
  const email = getInitialAdminEmail();
  const password = process.env.ADMIN_INITIAL_PASSWORD ?? '';

  const [existing] = await db
    .select({ id: adminAccounts.id })
    .from(adminAccounts)
    .where(eq(adminAccounts.email, email))
    .limit(1);
  if (existing) return 0;

  if (!password) {
    console.warn(
      `[admin] ADMIN_INITIAL_PASSWORD is not set; cannot bootstrap the initial account (${email}).`
    );
    return 0;
  }

  const policyError = getAdminPasswordPolicyError(password, email);
  if (policyError) {
    console.warn(`[admin] Initial administrator password rejected: ${policyError}`);
    return 0;
  }

  const passwordHash = await hashAdminPassword(password);
  const now = new Date();
  const [created] = await db
    .insert(adminAccounts)
    .values({
      id: `admin_${crypto.randomUUID()}`,
      email,
      displayName:
        process.env.ADMIN_INITIAL_DISPLAY_NAME?.trim() || DEFAULT_ADMIN_DISPLAY_NAME,
      role: 'admin',
      passwordHash,
      mustChangePassword: true,
      isActive: true,
      passwordUpdatedAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({ target: adminAccounts.email })
    .returning({ id: adminAccounts.id });

  return created ? 1 : 0;
}
