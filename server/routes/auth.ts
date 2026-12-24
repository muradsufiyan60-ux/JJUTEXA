import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { membershipApplications, studentCards } from '../db/schema.js';
import {
  ADMIN_COOKIE,
  MEMBER_COOKIE,
  createAdminSession,
  createStudentSession,
  findAdminAccount,
  revokeAdminSession,
  revokeStudentSession,
  setAdminCookie,
  setStudentCookie,
  verifyAdminAccountPassword,
} from '../lib/auth.js';
import { asyncHandler } from '../lib/http.js';
import { verifyPassword } from '../lib/password.js';
import { serializeApplication, serializeCard } from '../lib/serialize.js';
import { issueStandardCard } from '../lib/standardCard.js';
import {
  findMemberApplicationByIdentifier,
  memberThrottleKey,
  parseMemberIdentifier,
} from '../lib/memberLookup.js';
import {
  checkLoginThrottle,
  clearLoginFailures,
  recordLoginFailure,
} from '../lib/throttle.js';

const PENDING_MESSAGE =
  'Your membership application is still under review. You can log in once it is approved.';
const REJECTED_MESSAGE =
  'This membership application was not approved, so a student account cannot be accessed. Please contact the Executive Committee.';
const INVALID_CREDENTIALS = 'Incorrect Student ID/email or password.';
const INVALID_IDENTIFIER =
  'Enter your Student ID (e.g., TEXA/0001/26), university email, or administrator email.';

export const authRouter = Router();

/**
 * Unified login for students and administrators.
 *
 * The server determines the account type from the identifier, verifies the
 * matching credential set (scrypt-hashed student password or administrator
 * password), opens only the appropriate session, and returns the dashboard
 * route for the browser to follow.
 */
authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const rawIdentifier =
      typeof body.identifier === 'string'
        ? body.identifier
        : typeof body.email === 'string'
          ? body.email
          : typeof body.username === 'string'
            ? body.username
            : '';
    const identifier = rawIdentifier.trim();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      res.status(422).json({ error: INVALID_IDENTIFIER });
      return;
    }
    if (identifier.length > 254 || password.length > 256) {
      res.status(422).json({ error: INVALID_IDENTIFIER });
      return;
    }

    const now = Date.now();

    // Administrators authenticate with their email (database or configured env account).
    const adminAccount = await findAdminAccount(identifier);
    if (adminAccount) {
      const guardKey = `admin:${identifier.toLowerCase()}`;
      const previousFails = await checkLoginThrottle(guardKey, res, now);
      if (previousFails === null) return;

      const passwordMatches = await verifyAdminAccountPassword(adminAccount, password);
      if (!passwordMatches) {
        await recordLoginFailure(guardKey, previousFails, now);
        res.status(401).json({ error: INVALID_CREDENTIALS });
        return;
      }

      await clearLoginFailures(guardKey);
      await revokeStudentSession(req);
      res.clearCookie(MEMBER_COOKIE, { path: '/' });

      const { token, expiresAt, identity } = await createAdminSession(adminAccount);
      setAdminCookie(res, token, expiresAt);
      res.json({
        role: 'admin',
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
      return;
    }

    // Students authenticate with their auto-generated Student ID (TEXA/0001/26)
    // or, for backward compatibility, their registered university email.
    const memberIdentifier = parseMemberIdentifier(identifier);
    if (!memberIdentifier) {
      res.status(401).json({ error: INVALID_CREDENTIALS });
      return;
    }

    const throttleKey = memberThrottleKey(memberIdentifier);
    const previousFails = await checkLoginThrottle(throttleKey, res, now);
    if (previousFails === null) return;

    const recordFailure = async (): Promise<void> => {
      await recordLoginFailure(throttleKey, previousFails, now);
    };

    const application = await findMemberApplicationByIdentifier(memberIdentifier);

    if (!application) {
      await recordFailure();
      res.status(401).json({ error: INVALID_CREDENTIALS });
      return;
    }

    if (!application.passwordHash) {
      res.status(403).json({
        error:
          'This account has not set a password yet. Activate your account using your Student ID and registered phone, then log in again.',
      });
      return;
    }

    const passwordMatches = await verifyPassword(password, application.passwordHash);
    if (!passwordMatches) {
      await recordFailure();
      res.status(401).json({ error: INVALID_CREDENTIALS });
      return;
    }

    if (application.status !== 'Approved') {
      res.status(403).json({
        error: application.status === 'Pending' ? PENDING_MESSAGE : REJECTED_MESSAGE,
      });
      return;
    }

    await clearLoginFailures(throttleKey);
    await revokeAdminSession(req);
    res.clearCookie(ADMIN_COOKIE, { path: '/' });

    const { token, expiresAt } = await createStudentSession(application.studentIdKey);
    setStudentCookie(res, token, expiresAt);

    const [card] = await db
      .select()
      .from(studentCards)
      .where(eq(studentCards.studentIdKey, application.studentIdKey))
      .limit(1);
    let currentApplication = application;
    let resolvedCard = card;
    if (!resolvedCard || !resolvedCard.membershipId || !currentApplication.membershipId) {
      resolvedCard = await issueStandardCard(application);
      const [refreshed] = await db
        .select()
        .from(membershipApplications)
        .where(eq(membershipApplications.id, application.id))
        .limit(1);
      if (refreshed) currentApplication = refreshed;
    }

    const serializedCard = serializeCard(resolvedCard);
    res.json({
      role: 'student',
      redirectTo: '/student/dashboard',
      session: {
        isAuthenticated: true,
        studentIdKey: currentApplication.studentIdKey,
        studentId: currentApplication.membershipId ?? currentApplication.studentId,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application: serializeApplication(currentApplication),
      card: serializedCard,
    });
  })
);
