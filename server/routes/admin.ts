import { Router } from 'express';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  adminAccounts,
  adminSessions,
  loginAttempts,
  membershipApplications,
  studentCards,
  studentSessions,
} from '../db/schema.js';
import {
  ADMIN_COOKIE,
  createAdminSession,
  requireAdmin,
  revokeAdminSession,
  setAdminCookie,
  verifyAdminCredentials,
} from '../lib/auth.js';
import {
  getAdminPasswordPolicyError,
  hashAdminPassword,
  verifyAdminPassword,
} from '../lib/adminPassword.js';
import { asyncHandler, asStringArray } from '../lib/http.js';
import { serializeApplication, serializeCard } from '../lib/serialize.js';
import {
  ensureStandardCardsForApprovedApplications,
  issueStandardCard,
  suspendStandardCard,
} from '../lib/standardCard.js';
import {
  checkLoginThrottle,
  clearLoginFailures,
  recordLoginFailure,
} from '../lib/throttle.js';
import { seedDemoApplications } from '../db/seed.js';
import { STANDARD_ID_COURSE } from '../../src/utils/memberCard.js';
import { isValidEmail, normalizeEmail, normalizeStudentId } from '../../src/utils/validation.js';

export const adminRouter = Router();

adminRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const guardKey = `admin:${identifier.trim().toLowerCase()}`;
    const now = Date.now();
    const previousFails = await checkLoginThrottle(guardKey, res, now);
    if (previousFails === null) return;

    const account = await verifyAdminCredentials(identifier, password);
    if (!account) {
      await recordLoginFailure(guardKey, previousFails, now);
      res
        .status(401)
        .json({ error: 'Invalid credentials. Please check your email and password.' });
      return;
    }
    await clearLoginFailures(guardKey);
    const { token, expiresAt, identity } = await createAdminSession(account);
    setAdminCookie(res, token, expiresAt);
    res.json({
      redirectTo: identity.mustChangePassword ? '/admin/change-password' : '/admin',
      session: {
        isAuthenticated: true,
        username: identity.identifier,
        displayName: identity.displayName,
        role: identity.role,
        mustChangePassword: identity.mustChangePassword,
        loggedInAt: new Date().toISOString(),
      },
    });
  })
);

adminRouter.get('/session', requireAdmin, (_req, res) => {
  const admin = res.locals.admin as {
    identifier: string;
    displayName: string;
    role: string;
    mustChangePassword: boolean;
  };
  res.json({
    session: {
      isAuthenticated: true,
      username: admin.identifier,
      displayName: admin.displayName,
      role: admin.role,
      mustChangePassword: admin.mustChangePassword,
      loggedInAt: new Date().toISOString(),
    },
  });
});

adminRouter.post(
  '/change-password',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const admin = res.locals.admin as { identifier: string };
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      res.status(422).json({ error: 'Enter your current password and a new password.' });
      return;
    }

    const [account] = await db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.email, normalizeEmail(admin.identifier)))
      .limit(1);
    if (!account || !account.isActive) {
      res.status(400).json({
        error: 'Password changes are only available for active database administrator accounts.',
      });
      return;
    }

    const currentMatches = await verifyAdminPassword(currentPassword, account.passwordHash);
    if (!currentMatches) {
      res.status(401).json({ error: 'Your current password is incorrect.' });
      return;
    }

    const policyError = getAdminPasswordPolicyError(newPassword, account.email);
    if (policyError) {
      res.status(422).json({ error: policyError });
      return;
    }
    if (newPassword === currentPassword) {
      res.status(422).json({ error: 'Choose a new password that differs from the current one.' });
      return;
    }

    const now = new Date();
    const passwordHash = await hashAdminPassword(newPassword);
    await db
      .update(adminAccounts)
      .set({
        passwordHash,
        mustChangePassword: false,
        passwordUpdatedAt: now,
        updatedAt: now,
      })
      .where(eq(adminAccounts.id, account.id));

    // Invalidate every previous admin session, then issue a fresh session for
    // the current browser so the administrator stays signed in safely.
    await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(eq(adminSessions.identifier, account.email));

    const { token, expiresAt, identity } = await createAdminSession({
      email: account.email,
      displayName: account.displayName,
      role: account.role,
      mustChangePassword: false,
      isActive: true,
      source: 'database',
    });
    setAdminCookie(res, token, expiresAt);
    res.json({
      ok: true,
      session: {
        isAuthenticated: true,
        username: identity.identifier,
        displayName: identity.displayName,
        role: identity.role,
        mustChangePassword: identity.mustChangePassword,
        loggedInAt: new Date().toISOString(),
      },
    });
  })
);

adminRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await revokeAdminSession(req);
    res.clearCookie(ADMIN_COOKIE, { path: '/' });
    res.json({ ok: true });
  })
);

adminRouter.get(
  '/applications',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const rows = await db
      .select()
      .from(membershipApplications)
      .orderBy(desc(membershipApplications.submittedAt));
    res.json({ applications: rows.map(serializeApplication) });
  })
);

/**
 * Approved students roster for the downloadable PDF report.
 * Reads live database records only, excludes pending/rejected applications,
 * joins each member's card for their course, and returns only the fields
 * required for the report (no photos, phone numbers or dates).
 */
adminRouter.get(
  '/reports/approved-students',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const rows = await db
      .select({
        studentId: sql<string>`coalesce(nullif(${membershipApplications.membershipId}, ''), ${membershipApplications.studentId})`,
        fullName: membershipApplications.fullName,
        gender: sql<string>`coalesce(${membershipApplications.gender}, '')`,
        department: membershipApplications.department,
        course: sql<string>`coalesce(nullif(${studentCards.course}, ''), ${STANDARD_ID_COURSE})`,
      })
      .from(membershipApplications)
      .leftJoin(
        studentCards,
        eq(studentCards.studentIdKey, membershipApplications.studentIdKey)
      )
      .where(eq(membershipApplications.status, 'Approved'));

    const students = rows
      .map((row) => ({
        studentId: row.studentId.trim(),
        fullName: row.fullName.trim(),
        gender: row.gender.trim(),
        department: row.department.trim(),
        course: row.course.trim(),
      }))
      .sort(
        (a, b) =>
          a.fullName.localeCompare(b.fullName, 'en', { sensitivity: 'base' }) ||
          a.studentId.localeCompare(b.studentId, 'en')
      );

    res.json({
      students,
      total: students.length,
      generatedAt: new Date().toISOString(),
    });
  })
);

adminRouter.patch(
  '/applications/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = req.params.id;
    const body = req.body ?? {};
    const [existing] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.id, id))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Membership application not found.' });
      return;
    }

    const patch: Partial<typeof membershipApplications.$inferInsert> = {};
    const stringFields = [
      'fullName',
      'gender',
      'phone',
      'college',
      'department',
      'academicYear',
      'previousExperience',
      'motivation',
      'contribution',
      'adminNotes',
    ] as const;
    for (const field of stringFields) {
      if (typeof body[field] === 'string') {
        (patch as Record<string, unknown>)[field] = body[field];
      }
    }
    if (typeof body.universityEmail === 'string') {
      const nextEmail = body.universityEmail.trim();
      if (!isValidEmail(nextEmail)) {
        res.status(422).json({ error: 'Enter a valid university email address.' });
        return;
      }
      if (normalizeEmail(nextEmail) !== normalizeEmail(existing.universityEmail)) {
        const [emailTaken] = await db
          .select({ id: membershipApplications.id })
          .from(membershipApplications)
          .where(
            and(
              sql`lower(btrim(${membershipApplications.universityEmail})) = ${normalizeEmail(nextEmail)}`,
              ne(membershipApplications.id, existing.id)
            )
          )
          .limit(1);
        if (emailTaken) {
          res.status(409).json({
            error: 'Another membership application already uses that university email address.',
          });
          return;
        }
      }
      patch.universityEmail = nextEmail;
    }
    if (Array.isArray(body.technicalSkills)) {
      patch.technicalSkills = asStringArray(body.technicalSkills);
    }
    if (Array.isArray(body.technologyInterests)) {
      patch.technologyInterests = asStringArray(body.technologyInterests);
    }
    if (typeof body.agreedToRules === 'boolean') {
      patch.agreedToRules = body.agreedToRules;
    }
    if (['Pending', 'Approved', 'Rejected'].includes(body.status)) {
      patch.status = body.status;
      patch.reviewedAt = body.reviewedAt ? new Date(body.reviewedAt) : new Date();
    } else if (typeof body.reviewedAt === 'string') {
      patch.reviewedAt = new Date(body.reviewedAt);
    }
    if (['General Member', 'Active Member'].includes(body.membershipTier)) {
      patch.membershipTier = body.membershipTier;
    }

    let nextKey = existing.studentIdKey;
    if (typeof body.studentId === 'string' && body.studentId.trim()) {
      nextKey = normalizeStudentId(body.studentId);
      if (!nextKey) {
        res.status(422).json({ error: 'Student ID cannot be empty.' });
        return;
      }
      if (nextKey !== existing.studentIdKey) {
        const [duplicate] = await db
          .select({ id: membershipApplications.id })
          .from(membershipApplications)
          .where(eq(membershipApplications.studentIdKey, nextKey))
          .limit(1);
        if (duplicate) {
          res.status(409).json({ error: 'Another application already uses that student ID.' });
          return;
        }
      }
      patch.studentId = body.studentId.trim();
      patch.studentIdKey = nextKey;
    }

    const [updated] = await db
      .update(membershipApplications)
      .set(patch)
      .where(eq(membershipApplications.id, id))
      .returning();

    if (nextKey !== existing.studentIdKey) {
      await db
        .update(studentCards)
        .set({ studentId: updated.studentId, studentIdKey: nextKey })
        .where(eq(studentCards.studentIdKey, existing.studentIdKey));
    }

    if (updated.status === 'Approved') {
      // Approval immediately issues the standard digital ID and permanently
      // assigns the member's TEXA/####/YY membership ID (an existing ID is
      // never reassigned).
      const card = await issueStandardCard(updated);
      const [refreshed] = await db
        .select()
        .from(membershipApplications)
        .where(eq(membershipApplications.id, updated.id))
        .limit(1);
      res.json({
        application: serializeApplication(refreshed ?? updated),
        card: serializeCard(card),
      });
      return;
    }

    // Withdraw access: revoke live member sessions and suspend the card so a
    // pending/rejected record can never keep browsing the Member Portal.
    await db
      .update(studentSessions)
      .set({ revokedAt: new Date() })
      .where(eq(studentSessions.studentIdKey, nextKey));
    await suspendStandardCard(nextKey);

    res.json({ application: serializeApplication(updated) });
  })
);

adminRouter.delete(
  '/applications/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const [existing] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.id, req.params.id))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Membership application not found.' });
      return;
    }
    await db
      .delete(membershipApplications)
      .where(eq(membershipApplications.id, req.params.id));
    await db.delete(studentCards).where(eq(studentCards.studentIdKey, existing.studentIdKey));
    await db
      .update(studentSessions)
      .set({ revokedAt: new Date() })
      .where(eq(studentSessions.studentIdKey, existing.studentIdKey));
    res.json({ ok: true });
  })
);

adminRouter.post(
  '/reset-membership-data',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    await db.delete(studentSessions);
    await db.delete(studentCards);
    await db.delete(loginAttempts);
    await db.delete(membershipApplications);
    const seeded = await seedDemoApplications();
    const cardsIssued = await ensureStandardCardsForApprovedApplications();
    res.json({ ok: true, seeded, cardsIssued });
  })
);
