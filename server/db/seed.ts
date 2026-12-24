import { eq } from 'drizzle-orm';
import { normalizeStudentId } from '../../src/utils/validation.js';
import { DEMO_STUDENT_PASSWORD } from '../../src/utils/demoAuth.js';
import { SEED_APPLICATIONS } from '../../src/data/seedData.js';
import { db } from './client.js';
import { membershipApplications } from './schema.js';
import { hashPassword } from '../lib/password.js';

/** Loads the demo membership applications. Safe to run repeatedly. */
export async function seedDemoApplications(): Promise<number> {
  const now = new Date();
  const rows = await Promise.all(
    SEED_APPLICATIONS.map(async (app) => ({
      id: app.id,
      referenceNumber: app.referenceNumber,
      fullName: app.fullName,
      studentId: app.studentId,
      studentIdKey: normalizeStudentId(app.studentId),
      gender: app.gender ?? '',
      universityEmail: app.universityEmail,
      phone: app.phone,
      college: app.college,
      department: app.department,
      academicYear: app.academicYear,
      passwordHash: await hashPassword(DEMO_STUDENT_PASSWORD),
      passwordUpdatedAt: now,
      technicalSkills: app.technicalSkills,
      technologyInterests: app.technologyInterests,
      previousExperience: app.previousExperience,
      motivation: app.motivation,
      contribution: app.contribution,
      agreedToRules: app.agreedToRules,
      status: app.status,
      membershipTier: app.membershipTier,
      adminNotes: app.adminNotes,
      submittedAt: new Date(app.submittedAt),
      reviewedAt: app.reviewedAt ? new Date(app.reviewedAt) : null,
      isDemoRecord: app.isDemoRecord ?? true,
    }))
  );

  await db.insert(membershipApplications).values(rows).onConflictDoNothing();
  return rows.length;
}

/**
 * Backfills demo accounts created before password login existed.
 * Only touches seed records that still have an empty password hash; real
 * student accounts and any password a demo user has set are left untouched.
 */
export async function ensureDemoStudentCredentials(): Promise<number> {
  const demoRows = await db
    .select({
      id: membershipApplications.id,
      passwordHash: membershipApplications.passwordHash,
    })
    .from(membershipApplications)
    .where(eq(membershipApplications.isDemoRecord, true));

  const missing = demoRows.filter((row) => !row.passwordHash);
  if (missing.length === 0) return 0;

  let updated = 0;
  for (const row of missing) {
    const passwordHash = await hashPassword(DEMO_STUDENT_PASSWORD);
    const result = await db
      .update(membershipApplications)
      .set({ passwordHash, passwordUpdatedAt: new Date() })
      .where(eq(membershipApplications.id, row.id))
      .returning({ id: membershipApplications.id });
    if (result.length > 0) updated += 1;
  }
  return updated;
}
