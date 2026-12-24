import { and, eq, isNull, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  membershipApplications,
  membershipIdCounters,
  studentCards,
  type MembershipApplicationRow,
} from '../db/schema.js';

/** Fixed prefix printed on every JJUTEXA membership credential. */
export const MEMBERSHIP_ID_PREFIX = 'TEXA';

/** Width of the incrementing student number (`0001`). */
const SERIAL_WIDTH = 4;

/**
 * Builds the human-readable membership ID, e.g. `TEXA/0001/26`.
 *
 * The numeric part is the per-year sequence and the trailing segment is the
 * two-digit calendar year of issuance.
 */
export function formatMembershipId(serial: number, year = new Date().getFullYear()): string {
  if (!Number.isInteger(serial) || serial < 1) {
    throw new Error('Membership ID serial must be a positive integer.');
  }
  const yearSuffix = String(Math.abs(year) % 100).padStart(2, '0');
  return `${MEMBERSHIP_ID_PREFIX}/${String(serial).padStart(SERIAL_WIDTH, '0')}/${yearSuffix}`;
}

/** Extracts the two-digit year suffix from a membership ID, if it matches the format. */
export function membershipIdYear(membershipId: string): number | null {
  const match = /^TEXA\/(\d+)\/(\d{2})$/.exec(membershipId.trim());
  if (!match) return null;
  const suffix = Number(match[2]);
  return suffix >= 70 ? 1900 + suffix : 2000 + suffix;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === '23505'
  );
}

/**
 * Atomically reserves the next sequence number for a calendar year.
 *
 * A dedicated counter row per year is incremented with `UPDATE ... RETURNING`,
 * which PostgreSQL serialises so two simultaneous approvals can never receive
 * the same number. On the very first allocation of a year the counter starts
 * after the highest ID already stored for that year, so backfilled or imported
 * records are never reused.
 */
export async function reserveMembershipSerial(year = new Date().getFullYear()): Promise<number> {
  const yearSuffix = String(Math.abs(year) % 100).padStart(2, '0');
  const pattern = `^${MEMBERSHIP_ID_PREFIX}/[0-9]+/${yearSuffix}$`;

  const [existing] = await db.select({
    maxSerial: sql<number>`coalesce(max(case when ${membershipApplications.membershipId} ~ ${pattern} then split_part(${membershipApplications.membershipId}, '/', 2)::int end), 0)`,
  }).from(membershipApplications);

  const start = Number(existing?.maxSerial ?? 0) + 1;

  const [counter] = await db
    .insert(membershipIdCounters)
    .values({ year, lastValue: start })
    .onConflictDoUpdate({
      target: membershipIdCounters.year,
      set: { lastValue: sql`${membershipIdCounters.lastValue} + 1` },
    })
    .returning({ lastValue: membershipIdCounters.lastValue });

  return counter.lastValue;
}

async function membershipIdExists(membershipId: string): Promise<boolean> {
  const [application] = await db
    .select({ id: membershipApplications.id })
    .from(membershipApplications)
    .where(eq(membershipApplications.membershipId, membershipId))
    .limit(1);
  if (application) return true;

  const [card] = await db
    .select({ id: studentCards.id })
    .from(studentCards)
    .where(eq(studentCards.membershipId, membershipId))
    .limit(1);
  return Boolean(card);
}

/**
 * Allocates the next unused membership ID for a calendar year.
 *
 * The counter guarantees distinct serials under concurrency; the extra
 * existence check protects against manually seeded data or a reset counter.
 */
export async function allocateMembershipId(year = new Date().getFullYear()): Promise<string> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const serial = await reserveMembershipSerial(year);
    const candidate = formatMembershipId(serial, year);
    if (!(await membershipIdExists(candidate))) {
      return candidate;
    }
  }
  throw new Error('Could not allocate a unique JJUTEXA membership ID.');
}

export interface EnsuredMembershipId {
  membershipId: string;
  application: MembershipApplicationRow;
}

/**
 * Returns the application's permanent membership ID, allocating one exactly
 * once if it does not exist yet.
 *
 * Allocation is idempotent and safe under simultaneous approvals: the row is
 * only updated while `membership_id` is still null, and a concurrent winner's
 * value is adopted instead of overwriting it. Existing IDs are never changed.
 */
export async function ensureMembershipIdForApplication(
  application: MembershipApplicationRow,
  options: { year?: number } = {}
): Promise<EnsuredMembershipId> {
  if (application.membershipId) {
    return { membershipId: application.membershipId, application };
  }

  const year =
    options.year ??
    application.reviewedAt?.getFullYear() ??
    application.submittedAt?.getFullYear() ??
    new Date().getFullYear();

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const membershipId = await allocateMembershipId(year);
    try {
      const [updated] = await db
        .update(membershipApplications)
        .set({
          membershipId,
          // New auto-registered applications have no typed student ID; their
          // permanent TEXA membership ID becomes the displayed student ID.
          ...(application.studentId.trim() ? {} : { studentId: membershipId }),
        })
        .where(
          and(
            eq(membershipApplications.id, application.id),
            isNull(membershipApplications.membershipId)
          )
        )
        .returning();
      if (updated) {
        return { membershipId, application: updated };
      }
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }

    // Another request assigned the ID first (or the candidate was already
    // taken); adopt the persisted value rather than replacing it.
    const [current] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.id, application.id))
      .limit(1);
    if (current?.membershipId) {
      return { membershipId: current.membershipId, application: current };
    }
    if (!current) {
      throw new Error('Membership application no longer exists.');
    }
  }

  throw new Error('Could not assign a permanent JJUTEXA membership ID.');
}
