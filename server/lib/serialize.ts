import type { MembershipApplication, StudentGender, StudentIdCard } from '../../src/types';
import type { MembershipApplicationRow, StudentCardRow } from '../db/schema';

const iso = (value: Date | null | undefined): string | undefined =>
  value ? value.toISOString() : undefined;

export function serializeApplication(row: MembershipApplicationRow): MembershipApplication {
  return {
    id: row.id,
    referenceNumber: row.referenceNumber,
    fullName: row.fullName,
    studentId: row.studentId,
    membershipId: row.membershipId ?? undefined,
    gender: (row.gender as MembershipApplication['gender']) || '',
    universityEmail: row.universityEmail,
    phone: row.phone,
    college: row.college,
    department: row.department,
    academicYear: row.academicYear as MembershipApplication['academicYear'],
    technicalSkills: row.technicalSkills ?? [],
    technologyInterests: row.technologyInterests ?? [],
    previousExperience: row.previousExperience,
    motivation: row.motivation,
    contribution: row.contribution,
    agreedToRules: row.agreedToRules,
    status: row.status as MembershipApplication['status'],
    membershipTier: row.membershipTier as MembershipApplication['membershipTier'],
    adminNotes: row.adminNotes,
    submittedAt: row.submittedAt.toISOString(),
    reviewedAt: iso(row.reviewedAt),
    isDemoRecord: row.isDemoRecord,
  };
}

export function serializeCard(row: StudentCardRow): StudentIdCard {
  return {
    id: row.id,
    // The permanent TEXA/####/YY ID is the canonical card credential number.
    cardNumber: row.membershipId ?? row.cardNumber,
    membershipId: row.membershipId ?? undefined,
    studentId: row.studentId,
    studentIdKey: row.studentIdKey,
    fullName: row.fullName,
    gender: row.gender as StudentGender,
    department: row.department,
    course: row.course,
    phone: row.phone,
    photoUrl: row.photoUrl,
    qrPayload: row.qrPayload,
    qrImage: row.qrImage,
    status: row.status as StudentIdCard['status'],
    issuedAt: row.issuedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
