import { Router } from 'express';
import { eq, sql } from 'drizzle-orm';
import { db } from '../db/client';
import { membershipApplications, studentCards } from '../db/schema';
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
  verifyAdminCredentials,
} from '../lib/auth';
import { asyncHandler } from '../lib/http';
import { verifyPassword } from '../lib/password';
import { serializeApplication, serializeCard } from '../lib/serialize';
import { issueStandardCard } from '../lib/standardCard';
import {
  checkLoginThrottle,
  clearLoginFailures,
  recordLoginFailure,
} from '../lib/throttle';
import { isValidEmail, normalizeEmail } from '../../src/utils/validation';

const PENDING_MESSAGE =
  'Your membership application is still under review. You can log in once it is approved.';
const REJECTED_MESSAGE =
  'This membership application was not approved, so a student account cannot be accessed. Please contact the Executive Committee.';
const INVALID_CREDENTIALS = 'Incorrect email/username or password.';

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
      res.status(422).json({ error: 'Enter your email or username and your password.' });
      return;
    }
    if (identifier.length > 254 || password.length > 256) {
      res.status(422).json({ error: 'Enter a valid email/username and password.' });
      return;
    }

    const now = Date.now();

    // Administrators authenticate with their username or admin email.
    if (findAdminAccount(identifier)) {
      const guardKey = `admin:${identifier.toLowerCase()}`;
      const previousFails = await checkLoginThrottle(guardKey, res, now);
      if (previousFails === null) return;

      const account = await verifyAdminCredentials(identifier, password);
      if (!account) {
        await recordLoginFailure(guardKey, previousFails, now);
        res.status(401).json({ error: INVALID_CREDENTIALS });
        return;
      }

      await clearLoginFailures(guardKey);
      await revokeStudentSession(req);
      res.clearCookie(MEMBER_COOKIE, { path: '/' });

      const { token, expiresAt, identity } = await createAdminSession(account);
      setAdminCookie(res, token, expiresAt);
      res.json({
        role: 'admin',
        redirectTo: '/admin',
        session: {
          isAuthenticated: true,
          username: identity.identifier,
          displayName: identity.displayName,
          role: identity.role,
          loggedInAt: new Date().toISOString(),
        },
      });
      return;
    }

    // Any non-administrator identifier must be a valid student email.
    if (!isValidEmail(identifier)) {
      const guardKey = `login:${identifier.toLowerCase()}`;
      const previousFails = await checkLoginThrottle(guardKey, res, now);
      if (previousFails === null) return;
      await recordLoginFailure(guardKey, previousFails, now);
      res.status(401).json({ error: INVALID_CREDENTIALS });
      return;
    }

    const email = normalizeEmail(identifier);
    const throttleKey = `member:${email}`;
    const previousFails = await checkLoginThrottle(throttleKey, res, now);
    if (previousFails === null) return;

    const recordFailure = async (): Promise<void> => {
      await recordLoginFailure(throttleKey, previousFails, now);
    };

    const [application] = await db
      .select()
      .from(membershipApplications)
      .where(sql`lower(btrim(${membershipApplications.universityEmail})) = ${email}`)
      .limit(1);

    if (!application) {
      await recordFailure();
      res.status(401).json({ error: INVALID_CREDENTIALS });
      return;
    }

    if (!application.passwordHash) {
      res.status(403).json({
        error:
          'This account has not set a password yet. Activate your account using your student ID and registered phone, then log in again.',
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
    const resolvedCard = card ? serializeCard(card) : serializeCard(await issueStandardCard(application));

    res.json({
      role: 'student',
      redirectTo: '/student/dashboard',
      session: {
        isAuthenticated: true,
        studentIdKey: application.studentIdKey,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application: serializeApplication(application),
      card: resolvedCard,
    });
  })
);
