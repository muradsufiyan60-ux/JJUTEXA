import { eq, or, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { membershipApplications, type MembershipApplicationRow } from '../db/schema.js';
import { isValidEmail, normalizeEmail, normalizeStudentId } from '../../src/utils/validation.js';

export type MemberIdentifierKind = 'email' | 'student_id';

export interface MemberIdentifier {
  kind: MemberIdentifierKind;
  /** Canonical value used for database lookup and throttle keys. */
  value: string;
  /** Raw trimmed value supplied by the user. */
  raw: string;
}

/**
 * Classifies a student login identifier.
 *
 * Students sign in with their auto-generated Student ID (`TEXA/0001/26`) or,
 * for backward compatibility, their registered university email address.
 */
export function parseMemberIdentifier(rawIdentifier: string): MemberIdentifier | null {
  const raw = rawIdentifier.trim();
  if (!raw || raw.length > 254) return null;

  if (raw.includes('@')) {
    if (!isValidEmail(raw)) return null;
    return { kind: 'email', value: normalizeEmail(raw), raw };
  }

  const value = normalizeStudentId(raw);
  if (!value || value.length > 64) return null;
  return { kind: 'student_id', value, raw };
}

/** Stable, case-insensitive key used for login throttling. */
export function memberThrottleKey(identifier: MemberIdentifier): string {
  return identifier.kind === 'email'
    ? `member:${identifier.value}`
    : `member-id:${identifier.value}`;
}

export function findMemberApplicationByEmail(
  emailKey: string
): Promise<MembershipApplicationRow | null> {
  return db
    .select()
    .from(membershipApplications)
    .where(sql`lower(btrim(${membershipApplications.universityEmail})) = ${emailKey}`)
    .limit(1)
    .then((rows) => rows[0] ?? null);
}

export async function findMemberApplicationByStudentId(
  studentIdKey: string
): Promise<MembershipApplicationRow | null> {
  const [application] = await db
    .select()
    .from(membershipApplications)
    .where(
      or(
        eq(membershipApplications.studentIdKey, studentIdKey),
        sql`upper(btrim(coalesce(${membershipApplications.membershipId}, ''))) = ${studentIdKey}`,
        sql`upper(btrim(${membershipApplications.studentId})) = ${studentIdKey}`
      )
    )
    .limit(1);
  return application ?? null;
}

export function findMemberApplicationByIdentifier(
  identifier: MemberIdentifier
): Promise<MembershipApplicationRow | null> {
  return identifier.kind === 'email'
    ? findMemberApplicationByEmail(identifier.value)
    : findMemberApplicationByStudentId(identifier.value);
}
