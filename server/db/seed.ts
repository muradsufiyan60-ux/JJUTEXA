import { normalizeStudentId } from '../../src/utils/validation';
import { SEED_APPLICATIONS } from '../../src/data/seedData';
import { db } from './client';
import { membershipApplications } from './schema';

/** Loads the demo membership applications. Safe to run repeatedly. */
export async function seedDemoApplications(): Promise<number> {
  const rows = SEED_APPLICATIONS.map((app) => ({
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
  }));

  await db.insert(membershipApplications).values(rows).onConflictDoNothing();
  return rows.length;
}
