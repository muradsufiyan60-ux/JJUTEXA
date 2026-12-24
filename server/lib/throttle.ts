import type { Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { loginAttempts } from '../db/schema.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

/**
 * Returns the previous failure count for a login throttle key, or `null`
 * after sending a 429 response when the key is currently locked.
 */
export async function checkLoginThrottle(
  key: string,
  res: Response,
  now = Date.now()
): Promise<number | null> {
  const [attempt] = await db
    .select()
    .from(loginAttempts)
    .where(eq(loginAttempts.studentIdKey, key))
    .limit(1);
  if (attempt?.lockedUntil && attempt.lockedUntil.getTime() > now) {
    const retryAfter = Math.max(1, Math.ceil((attempt.lockedUntil.getTime() - now) / 1000));
    res.status(429).json({
      error: `Too many login attempts. Please try again in ${retryAfter}s.`,
      retryAfter,
    });
    return null;
  }
  return attempt && (!attempt.lockedUntil || attempt.lockedUntil.getTime() <= now)
    ? attempt.fails
    : 0;
}

export async function recordLoginFailure(
  key: string,
  previousFails: number,
  now = Date.now()
): Promise<void> {
  const fails = previousFails + 1;
  const lockedUntil = fails >= MAX_FAILED_ATTEMPTS ? new Date(now + LOCKOUT_MS) : null;
  const values = {
    fails: lockedUntil ? 0 : fails,
    lockedUntil,
    updatedAt: new Date(now),
  };
  await db
    .insert(loginAttempts)
    .values({ studentIdKey: key, ...values })
    .onConflictDoUpdate({ target: loginAttempts.studentIdKey, set: values });
}

export async function clearLoginFailures(key: string): Promise<void> {
  await db.delete(loginAttempts).where(eq(loginAttempts.studentIdKey, key));
}
