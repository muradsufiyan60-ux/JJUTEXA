import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  membershipApplications,
  studentCards,
  type MembershipApplicationRow,
  type StudentCardRow,
} from '../db/schema.js';
import type { StudentGender } from '../../src/types/index.js';
import {
  buildQrPayload,
  STANDARD_ID_COURSE,
  STANDARD_ID_PHOTO,
} from '../../src/utils/memberCard.js';
import {
  isValidEthiopianPhone,
  normalizeEthiopianPhone,
  toInternationalEthiopianPhone,
} from '../../src/utils/validation.js';
import { ensureMembershipIdForApplication } from './membershipId.js';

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
 * JJUTEXA ID immediately (no extra onboarding form required) and permanently
 * assigns their `TEXA/####/YY` membership ID. If the member already
 * personalized their card (photo/course), those choices are preserved while
 * application-derived fields stay in sync. An existing membership ID is never
 * reassigned.
 */
export async function issueStandardCard(
  application: MembershipApplicationRow
): Promise<StudentCardRow> {
  const [existing] = await db
    .select()
    .from(studentCards)
    .where(eq(studentCards.studentIdKey, application.studentIdKey))
    .limit(1);

  let syncedApplication = application;
  let membershipId = application.membershipId ?? null;

  // If an older card already carries an ID, persist it onto the application
  // instead of allocating a replacement.
  if (!membershipId && existing?.membershipId) {
    try {
      const [adopted] = await db
        .update(membershipApplications)
        .set({ membershipId: existing.membershipId })
        .where(
          and(
            eq(membershipApplications.id, application.id),
            isNull(membershipApplications.membershipId)
          )
        )
        .returning();
      if (adopted?.membershipId) {
        syncedApplication = adopted;
        membershipId = adopted.membershipId;
      } else {
        const [current] = await db
          .select()
          .from(membershipApplications)
          .where(eq(membershipApplications.id, application.id))
          .limit(1);
        if (current?.membershipId) {
          syncedApplication = current;
          membershipId = current.membershipId;
        }
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? (error as { code?: string }).code
          : undefined;
      if (code !== '23505') throw error;
      // If adoption conflicts (data anomaly), fall through and allocate fresh
      // only when the application still has no stored ID.
    }
  }

  if (!membershipId) {
    const ensured = await ensureMembershipIdForApplication(syncedApplication);
    syncedApplication = ensured.application;
    membershipId = ensured.membershipId;
  }

  const now = new Date();
  const fullName =
    syncedApplication.fullName.trim() || existing?.fullName || 'JJUTEXA Member';
  const gender = normalizeGender(
    syncedApplication.gender,
    normalizeGender(existing?.gender, 'Prefer not to say')
  );
  const department =
    syncedApplication.department.trim() || existing?.department || 'Institute of Technology';
  const phone = formatCardPhone(syncedApplication.phone ?? '', existing?.phone ?? '');
  const course = existing?.course?.trim() || STANDARD_ID_COURSE;
  const photoUrl = existing?.photoUrl?.trim() || STANDARD_ID_PHOTO;

  const qrPayload = buildQrPayload({
    studentId: syncedApplication.studentId,
    gender,
    course,
    membershipId,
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
        cardNumber: membershipId,
        membershipId,
        studentId: syncedApplication.studentId,
        studentIdKey: syncedApplication.studentIdKey,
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
      cardNumber: membershipId,
      membershipId,
      studentId: syncedApplication.studentId,
      studentIdKey: syncedApplication.studentIdKey,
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

/**
 * Backfills standard ID cards and permanent membership IDs for approved
 * applications that were approved before auto-issuance existed.
 */
export async function ensureStandardCardsForApprovedApplications(): Promise<number> {
  const approved = await db
    .select()
    .from(membershipApplications)
    .where(eq(membershipApplications.status, 'Approved'));

  let issued = 0;
  for (const application of approved) {
    const [existing] = await db
      .select({
        id: studentCards.id,
        membershipId: studentCards.membershipId,
        cardNumber: studentCards.cardNumber,
        qrPayload: studentCards.qrPayload,
      })
      .from(studentCards)
      .where(eq(studentCards.studentIdKey, application.studentIdKey))
      .limit(1);
    if (!existing) {
      await issueStandardCard(application);
      issued += 1;
    } else if (
      !application.membershipId ||
      !existing.membershipId ||
      existing.cardNumber !== existing.membershipId ||
      existing.qrPayload.includes('\nID:')
    ) {
      await issueStandardCard(application);
    }
  }
  return issued;
}
