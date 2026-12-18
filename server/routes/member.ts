import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router, type Response } from 'express';
import multer from 'multer';
import QRCode from 'qrcode';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../db/client';
import {
  loginAttempts,
  membershipApplications,
  studentCards,
} from '../db/schema';
import {
  createStudentSession,
  MEMBER_COOKIE,
  requireStudent,
  revokeStudentSession,
  setStudentCookie,
} from '../lib/auth';
import { asyncHandler, isNonEmptyString } from '../lib/http';
import { hashPassword, verifyPassword } from '../lib/password';
import { serializeApplication, serializeCard } from '../lib/serialize';
import { issueStandardCard } from '../lib/standardCard';
import {
  buildCardNumber,
  buildQrPayload,
  STANDARD_ID_PHOTO,
} from '../../src/utils/memberCard';
import {
  getPasswordValidationError,
  isValidEmail,
  isValidOptionalUrl,
  normalizeEmail,
  normalizeEthiopianPhone,
  normalizeStudentId,
  isValidEthiopianPhone,
  toInternationalEthiopianPhone,
} from '../../src/utils/validation';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;
const PENDING_MESSAGE =
  'Your membership application is still under review. You can log in once it is approved.';
const REJECTED_MESSAGE =
  'This membership application was not approved, so a student account cannot be accessed. Please contact the Executive Committee.';

export const uploadsDir = path.resolve(process.cwd(), 'server/uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      const error = new Error('Please upload a JPG, PNG or WebP image.') as Error & {
        statusCode?: number;
      };
      error.statusCode = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
});

export const memberRouter = Router();

async function loadMember(studentIdKey: string) {
  const [application] = await db
    .select()
    .from(membershipApplications)
    .where(eq(membershipApplications.studentIdKey, studentIdKey))
    .limit(1);
  const [card] = await db
    .select()
    .from(studentCards)
    .where(eq(studentCards.studentIdKey, studentIdKey))
    .limit(1);
  return {
    application: application ? serializeApplication(application) : null,
    card: card ? serializeCard(card) : null,
  };
}

async function findApplicationByEmail(emailKey: string) {
  const [row] = await db
    .select()
    .from(membershipApplications)
    .where(sql`lower(btrim(${membershipApplications.universityEmail})) = ${emailKey}`)
    .limit(1);
  return row ?? null;
}

/** Returns the previous failure count, or `null` when the key is locked (429 sent). */
async function checkThrottle(
  key: string,
  res: Response,
  now: number
): Promise<number | null> {
  const [attempt] = await db
    .select()
    .from(loginAttempts)
    .where(eq(loginAttempts.studentIdKey, key))
    .limit(1);
  if (attempt?.lockedUntil && attempt.lockedUntil.getTime() > now) {
    const retryAfter = Math.max(1, Math.ceil((attempt.lockedUntil.getTime() - now) / 1000));
    res.status(429).json({
      error: `Too many attempts. Please try again in ${retryAfter}s.`,
      retryAfter,
    });
    return null;
  }
  return attempt && (!attempt.lockedUntil || attempt.lockedUntil.getTime() <= now)
    ? attempt.fails
    : 0;
}

async function recordFailure(key: string, previousFails: number, now: number): Promise<void> {
  const fails = previousFails + 1;
  const lockedUntil = fails >= MAX_FAILED_ATTEMPTS ? new Date(now + LOCKOUT_MS) : null;
  const values = {
    fails: lockedUntil ? 0 : fails,
    lockedUntil,
    updatedAt: new Date(now),
  };
  await db
    .insert(loginAttempts)
    .values({ studentIdKey: key, ...values })
    .onConflictDoUpdate({ target: loginAttempts.studentIdKey, set: values });
}

memberRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !isValidEmail(email)) {
      res.status(422).json({ error: 'Enter your registered university email address.' });
      return;
    }
    if (!password || password.length > 256) {
      res.status(422).json({ error: 'Enter your account password.' });
      return;
    }

    const throttleKey = `member:${email}`;
    const now = Date.now();
    const previousFails = await checkThrottle(throttleKey, res, now);
    if (previousFails === null) return;

    const recordLoginFailure = async (message: string, status = 401): Promise<void> => {
      await recordFailure(throttleKey, previousFails, now);
      res.status(status).json({ error: message });
    };

    const application = await findApplicationByEmail(email);
    if (!application) {
      await recordLoginFailure('Incorrect email or password.');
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
      await recordLoginFailure('Incorrect email or password.');
      return;
    }

    if (application.status !== 'Approved') {
      res.status(403).json({
        error: application.status === 'Pending' ? PENDING_MESSAGE : REJECTED_MESSAGE,
      });
      return;
    }

    await db.delete(loginAttempts).where(eq(loginAttempts.studentIdKey, throttleKey));

    const { token, expiresAt } = await createStudentSession(application.studentIdKey);
    setStudentCookie(res, token, expiresAt);

    const loaded = await loadMember(application.studentIdKey);
    const card = loaded.card ?? serializeCard(await issueStandardCard(application));
    res.json({
      session: {
        isAuthenticated: true,
        studentIdKey: application.studentIdKey,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application: serializeApplication(application),
      card,
    });
  })
);

memberRouter.post(
  '/activate',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const studentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
    const studentIdKey = normalizeStudentId(studentId);
    const phone = normalizeEthiopianPhone(
      typeof body.phone === 'string' ? body.phone : ''
    );
    const password = typeof body.password === 'string' ? body.password : '';

    if (!studentIdKey) {
      res.status(422).json({ error: 'Enter your student ID number.' });
      return;
    }
    if (!phone) {
      res.status(422).json({ error: 'Enter the phone number registered with your membership.' });
      return;
    }
    const basePasswordError = getPasswordValidationError(password);
    if (basePasswordError) {
      res.status(422).json({ error: basePasswordError });
      return;
    }

    const throttleKey = `activate:${studentIdKey}`;
    const now = Date.now();
    const previousFails = await checkThrottle(throttleKey, res, now);
    if (previousFails === null) return;

    const [application] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.studentIdKey, studentIdKey))
      .limit(1);

    if (!application) {
      await recordFailure(throttleKey, previousFails, now);
      res.status(401).json({ error: 'No membership record matches that student ID.' });
      return;
    }
    if (application.status !== 'Approved') {
      res.status(403).json({
        error: application.status === 'Pending' ? PENDING_MESSAGE : REJECTED_MESSAGE,
      });
      return;
    }
    if (application.passwordHash) {
      res.status(409).json({
        error: 'This account already has a password. Log in with your email and password instead.',
      });
      return;
    }
    if (!application.universityEmail || !isValidEmail(application.universityEmail)) {
      res.status(409).json({
        error:
          'Your membership record has no valid university email. Please contact the Executive Committee to update it.',
      });
      return;
    }
    const emailPasswordError = getPasswordValidationError(password, application.universityEmail);
    if (emailPasswordError) {
      res.status(422).json({ error: emailPasswordError });
      return;
    }

    const registeredPhone = normalizeEthiopianPhone(application.phone);
    if (!phone || phone !== registeredPhone) {
      await recordFailure(throttleKey, previousFails, now);
      res.status(401).json({
        error: 'That phone number does not match the one registered with your membership.',
      });
      return;
    }

    const passwordHash = await hashPassword(password);
    const [updated] = await db
      .update(membershipApplications)
      .set({ passwordHash, passwordUpdatedAt: new Date() })
      .where(
        and(
          eq(membershipApplications.id, application.id),
          eq(membershipApplications.passwordHash, '')
        )
      )
      .returning({ id: membershipApplications.id });

    if (!updated) {
      res.status(409).json({
        error: 'This account already has a password. Log in with your email and password instead.',
      });
      return;
    }

    await db.delete(loginAttempts).where(eq(loginAttempts.studentIdKey, throttleKey));
    res.json({ ok: true, email: application.universityEmail });
  })
);

memberRouter.get(
  '/session',
  requireStudent,
  asyncHandler(async (_req, res) => {
    const studentIdKey = res.locals.studentIdKey as string;
    const expiresAt = res.locals.sessionExpiresAt as Date;
    const { application, card } = await loadMember(studentIdKey);
    if (!application) {
      res.status(401).json({ error: 'Your membership record is no longer available.' });
      return;
    }
    if (application.status !== 'Approved') {
      res.status(401).json({ error: 'Only approved members can access the Member Dashboard.' });
      return;
    }
    let resolvedCard = card;
    if (!resolvedCard) {
      const [row] = await db
        .select()
        .from(membershipApplications)
        .where(eq(membershipApplications.studentIdKey, studentIdKey))
        .limit(1);
      if (!row) {
        res.status(401).json({ error: 'Your membership record is no longer available.' });
        return;
      }
      resolvedCard = serializeCard(await issueStandardCard(row));
    }
    res.json({
      session: {
        isAuthenticated: true,
        studentIdKey,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application,
      card: resolvedCard,
    });
  })
);

memberRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await revokeStudentSession(req);
    res.clearCookie(MEMBER_COOKIE, { path: '/' });
    res.json({ ok: true });
  })
);

memberRouter.post(
  '/photo',
  requireStudent,
  upload.single('photo'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(422).json({ error: 'Choose a profile photo to upload.' });
      return;
    }
    const extension =
      req.file.mimetype === 'image/png'
        ? 'png'
        : req.file.mimetype === 'image/webp'
          ? 'webp'
          : 'jpg';
    const fileName = `${crypto.randomUUID()}.${extension}`;
    await fs.promises.writeFile(path.join(uploadsDir, fileName), req.file.buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  })
);

memberRouter.put(
  '/card',
  requireStudent,
  asyncHandler(async (req, res) => {
    const studentIdKey = res.locals.studentIdKey as string;
    const body = req.body ?? {};

    const [application] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.studentIdKey, studentIdKey))
      .limit(1);
    if (!application || application.status !== 'Approved') {
      res.status(403).json({ error: 'Only approved members can be issued a digital ID card.' });
      return;
    }

    const fullName = isNonEmptyString(body.fullName, 3) ? body.fullName.trim().slice(0, 120) : '';
    const gender =
      body.gender === 'Male' || body.gender === 'Female' || body.gender === 'Prefer not to say'
        ? body.gender
        : '';
    const department = isNonEmptyString(body.department)
      ? body.department.trim().slice(0, 120)
      : '';
    const course = isNonEmptyString(body.course) ? body.course.trim().slice(0, 160) : '';
    const phoneDigits = normalizeEthiopianPhone(
      typeof body.phone === 'string' ? body.phone : ''
    );
    const photoUrl = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';

    if (!fullName) {
      res.status(422).json({ error: 'Enter your full name as registered.' });
      return;
    }
    if (!gender) {
      res.status(422).json({ error: 'Select your gender.' });
      return;
    }
    if (!department) {
      res.status(422).json({ error: 'Select your department.' });
      return;
    }
    if (!course) {
      res.status(422).json({ error: 'Select or type the course you are taking.' });
      return;
    }
    if (!isValidEthiopianPhone(phoneDigits)) {
      res.status(422).json({ error: 'Enter a valid Ethiopian mobile number.' });
      return;
    }
    if (
      !photoUrl ||
      (photoUrl !== STANDARD_ID_PHOTO &&
        !photoUrl.startsWith('/uploads/') &&
        !isValidOptionalUrl(photoUrl))
    ) {
      res.status(422).json({ error: 'A profile photo is required for your ID card.' });
      return;
    }

    const phoneInternational = `+${toInternationalEthiopianPhone(phoneDigits)}`;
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

    const [existing] = await db
      .select()
      .from(studentCards)
      .where(eq(studentCards.studentIdKey, studentIdKey))
      .limit(1);

    const now = new Date();
    const cardValues = {
      studentId: application.studentId,
      studentIdKey,
      fullName,
      gender,
      department,
      course,
      phone: phoneInternational,
      photoUrl,
      qrPayload,
      qrImage,
      updatedAt: now,
    };

    const { saved, updatedApplication } = await db.transaction(async (tx) => {
      // Keep the approved membership profile in sync with the card details.
      const [updatedApp] = await tx
        .update(membershipApplications)
        .set({ fullName, gender, department, phone: phoneInternational })
        .where(eq(membershipApplications.id, application.id))
        .returning();

      const [savedCard] = existing
        ? await tx
            .update(studentCards)
            .set(cardValues)
            .where(eq(studentCards.id, existing.id))
            .returning()
        : await tx
            .insert(studentCards)
            .values({
              ...cardValues,
              id: `card_${crypto.randomUUID()}`,
              cardNumber: buildCardNumber(application.studentId),
              status: 'Active',
              issuedAt: now,
            })
            .returning();

      return { saved: savedCard, updatedApplication: updatedApp };
    });

    res.json({
      card: serializeCard(saved),
      application: serializeApplication(updatedApplication),
    });
  })
);
