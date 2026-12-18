import { Router } from 'express';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { db } from '../db/client';
import {
  loginAttempts,
  membershipApplications,
  studentCards,
  studentSessions,
} from '../db/schema';
import {
  ADMIN_COOKIE,
  createAdminSession,
  requireAdmin,
  revokeAdminSession,
  setAdminCookie,
  verifyAdminCredentials,
} from '../lib/auth';import { asyncHandler, asStringArray } from '../lib/http';
import { serializeApplication } from '../lib/serialize';
import {
  ensureStandardCardsForApprovedApplications,
  issueStandardCard,
  suspendStandardCard,
} from '../lib/standardCard';
import { seedDemoApplications } from '../db/seed';
import { isValidEmail, normalizeEmail, normalizeStudentId } from '../../src/utils/validation';

export const adminRouter = Router();

adminRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const guardKey = `admin:${identifier.trim().toLowerCase()}`;
    const now = Date.now();
    const [attempt] = await db
      .select()
      .from(loginAttempts)
      .where(eq(loginAttempts.studentIdKey, guardKey))
      .limit(1);
    if (attempt?.lockedUntil && attempt.lockedUntil.getTime() > now) {
      const retryAfter = Math.max(1, Math.ceil((attempt.lockedUntil.getTime() - now) / 1000));
      res.status(429).json({
        error: `Too many login attempts. Please try again in ${retryAfter}s.`,
        retryAfter,
      });
      return;
    }

    const recordFailure = async (): Promise<void> => {
      const fails =
        (attempt && (!attempt.lockedUntil || attempt.lockedUntil.getTime() <= now)
          ? attempt.fails
          : 0) + 1;
      const lockedUntil = fails >= 5 ? new Date(now + 60 * 1000) : null;
      await db
        .insert(loginAttempts)
        .values({
          studentIdKey: guardKey,
          fails: lockedUntil ? 0 : fails,
          lockedUntil,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: loginAttempts.studentIdKey,
          set: { fails: lockedUntil ? 0 : fails, lockedUntil, updatedAt: new Date() },
        });
    };

    const account = verifyAdminCredentials(identifier, password);
    if (!account) {
      await recordFailure();
      res
        .status(401)
        .json({ error: 'Invalid credentials. Please check your username/email and password.' });
      return;
    }
    await db.delete(loginAttempts).where(eq(loginAttempts.studentIdKey, guardKey));
    const { token, expiresAt, identity } = await createAdminSession(account);
    setAdminCookie(res, token, expiresAt);
    res.json({
      session: {
        isAuthenticated: true,
        username: identity.identifier,
        displayName: identity.displayName,
        role: identity.role,
        loggedInAt: new Date().toISOString(),
      },
    });
  })
);

adminRouter.get('/session', requireAdmin, (_req, res) => {
  const admin = res.locals.admin as { identifier: string; displayName: string; role: string };
  res.json({
    session: {
      isAuthenticated: true,
      username: admin.identifier,
      displayName: admin.displayName,
      role: admin.role,
      loggedInAt: new Date().toISOString(),
    },
  });
});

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
      // Approval immediately issues the standard digital ID (or refreshes an
      // existing personalized card with the latest application details).
      await issueStandardCard(updated);
    } else {
      // Withdraw access: revoke live member sessions and suspend the card so a
      // pending/rejected record can never keep browsing the Member Portal.
      await db
        .update(studentSessions)
        .set({ revokedAt: new Date() })
        .where(eq(studentSessions.studentIdKey, nextKey));
      await suspendStandardCard(nextKey);
    }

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
