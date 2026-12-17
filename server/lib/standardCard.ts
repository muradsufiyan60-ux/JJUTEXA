import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { eq } from 'drizzle-orm';
import { db } from '../db/client';
import {
  membershipApplications,
  studentCards,
  type MembershipApplicationRow,
  type StudentCardRow,
} from '../db/schema';
import type { StudentGender } from '../../src/types';
import {
  buildCardNumber,
  buildQrPayload,
  STANDARD_ID_COURSE,
  STANDARD_ID_PHOTO,
} from '../../src/utils/memberCard';
import {
  isValidEthiopianPhone,
  normalizeEthiopianPhone,
  toInternationalEthiopianPhone,
} from '../../src/utils/validation';

const GENDERS: StudentGender[] = ['Male', 'Female', 'Prefer not to say'];

function normalizeGender(value: string | null | undefined, fallback: StudentGender): StudentGender {
  return GENDERS.includes(value as StudentGender) ? (value as StudentGender) : fallback;
}

function formatCardPhone(value: string, fallback: string): string {
  const digits = normalizeEthiopianPhone(value);
  if (!isValidEthiopianPhone(digits)) return fallback;
  return `+${toInternationalEthiopianPhone(digits)}`;
}

/**
 * Issues or refreshes the single digital ID card for an approved member.
 *
 * When a member is approved for the first time this creates the standard
 * JJUTEXA ID immediately (no extra onboarding form required). If the member
 * already personalized their card (photo/course), those choices are preserved
 * while application-derived fields stay in sync.
 */
export async function issueStandardCard(
  application: MembershipApplicationRow
): Promise<StudentCardRow> {
  const [existing] = await db
    .select()
    .from(studentCards)
    .where(eq(studentCards.studentIdKey, application.studentIdKey))
    .limit(1);

  const now = new Date();
  const fullName = application.fullName.trim() || existing?.fullName || 'JJUTEXA Member';
  const gender = normalizeGender(
    application.gender,
    normalizeGender(existing?.gender, 'Prefer not to say')
  );
  const department =
    application.department.trim() || existing?.department || 'Institute of Technology';
  const phone = formatCardPhone(application.phone ?? '', existing?.phone ?? '');
  const course = existing?.course?.trim() || STANDARD_ID_COURSE;
  const photoUrl = existing?.photoUrl?.trim() || STANDARD_ID_PHOTO;

  const qrPayload = buildQrPayload({
    studentId: application.studentId,
    gender,
    course,
  });
  const qrImage = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 512,
    color: { dark: '#0A1A31', light: '#FFFFFF' },
  });

  if (existing) {
    const [updated] = await db
      .update(studentCards)
      .set({
        studentId: application.studentId,
        studentIdKey: application.studentIdKey,
        fullName,
        gender,
        department,
        phone,
        photoUrl,
        qrPayload,
        qrImage,
        status: 'Active',
        updatedAt: now,
      })
      .where(eq(studentCards.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(studentCards)
    .values({
      id: `card_${crypto.randomUUID()}`,
      cardNumber: buildCardNumber(application.studentId),
      studentId: application.studentId,
      studentIdKey: application.studentIdKey,
      fullName,
      gender,
      department,
      course,
      phone,
      photoUrl,
      qrPayload,
      qrImage,
      status: 'Active',
      issuedAt: now,
      updatedAt: now,
    })
    .returning();
  return created;
}

/** Suspends a member's card when their approval is withdrawn. */
export async function suspendStandardCard(studentIdKey: string): Promise<void> {
  await db
    .update(studentCards)
    .set({ status: 'Suspended', updatedAt: new Date() })
    .where(eq(studentCards.studentIdKey, studentIdKey));
}

/** Backfills standard IDs for approved applications that don't have a card yet. */
export async function ensureStandardCardsForApprovedApplications(): Promise<number> {
  const approved = await db
    .select()
    .from(membershipApplications)
    .where(eq(membershipApplications.status, 'Approved'));

  let issued = 0;
  for (const application of approved) {
    const [existing] = await db
      .select({ id: studentCards.id })
      .from(studentCards)
      .where(eq(studentCards.studentIdKey, application.studentIdKey))
      .limit(1);
    if (!existing) {
      await issueStandardCard(application);
      issued += 1;
    }
  }
  return issued;
}
