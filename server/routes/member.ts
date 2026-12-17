import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import QRCode from 'qrcode';
import { eq } from 'drizzle-orm';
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
import { serializeApplication, serializeCard } from '../lib/serialize';
import { issueStandardCard } from '../lib/standardCard';
import { buildCardNumber, buildQrPayload } from '../../src/utils/memberCard';
import {
  isValidOptionalUrl,
  normalizeEthiopianPhone,
  normalizeStudentId,
  isValidEthiopianPhone,
  toInternationalEthiopianPhone,
} from '../../src/utils/validation';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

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

memberRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const studentId = typeof body.studentId === 'string' ? body.studentId : '';
    const studentIdKey = normalizeStudentId(studentId);
    const enteredPhone = normalizeEthiopianPhone(
      typeof body.phone === 'string' ? body.phone : ''
    );

    if (!studentIdKey) {
      res.status(422).json({ error: 'Enter your student ID to continue.' });
      return;
    }

    const now = Date.now();
    const [attempt] = await db
      .select()
      .from(loginAttempts)
      .where(eq(loginAttempts.studentIdKey, studentIdKey))
      .limit(1);

    if (attempt?.lockedUntil && attempt.lockedUntil.getTime() > now) {
      const retryAfter = Math.max(1, Math.ceil((attempt.lockedUntil.getTime() - now) / 1000));
      res.status(429).json({
        error: `Too many attempts. Please try again in ${retryAfter}s.`,
        retryAfter,
      });
      return;
    }

    const previousFails =
      attempt && (!attempt.lockedUntil || attempt.lockedUntil.getTime() <= now)
        ? attempt.fails
        : 0;

    const recordFailure = async (message: string, status = 401): Promise<void> => {
      const fails = previousFails + 1;
      const lockedUntil = fails >= MAX_FAILED_ATTEMPTS ? new Date(now + LOCKOUT_MS) : null;
      await db
        .insert(loginAttempts)
        .values({
          studentIdKey,
          fails: lockedUntil ? 0 : fails,
          lockedUntil,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: loginAttempts.studentIdKey,
          set: {
            fails: lockedUntil ? 0 : fails,
            lockedUntil,
            updatedAt: new Date(),
          },
        });
      res.status(status).json({ error: message });
    };

    const [application] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.studentIdKey, studentIdKey))
      .limit(1);

    if (!application) {
      await recordFailure(
        'No membership record matches that student ID. Apply for membership or check your application status.'
      );
      return;
    }

    if (application.status !== 'Approved') {
      await recordFailure(
        application.status === 'Pending'
          ? 'Your membership application is still under review. Your standard digital ID will be issued automatically once it is approved.'
          : 'This membership application was not approved, so no digital ID can be issued. Please contact the Executive Committee.',
        application.status === 'Pending' ? 403 : 401
      );
      return;
    }

    const registeredPhone = normalizeEthiopianPhone(application.phone);
    if (!enteredPhone || enteredPhone !== registeredPhone) {
      await recordFailure(
        'That phone number does not match the one registered with your membership.'
      );
      return;
    }

    await db.delete(loginAttempts).where(eq(loginAttempts.studentIdKey, studentIdKey));

    const { token, expiresAt } = await createStudentSession(studentIdKey);
    setStudentCookie(res, token, expiresAt);

    const loaded = await loadMember(studentIdKey);
    const card = loaded.card ?? serializeCard(await issueStandardCard(application));
    res.json({
      session: {
        isAuthenticated: true,
        studentIdKey,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application: serializeApplication(application),
      card,
    });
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
      res.status(401).json({ error: 'Only approved members can access the Member Portal.' });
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
      (!photoUrl.startsWith('/uploads/') && !isValidOptionalUrl(photoUrl))
    ) {
      res.status(422).json({ error: 'A profile photo is required for your ID card.' });
      return;
    }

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
      phone: `+${toInternationalEthiopianPhone(phoneDigits)}`,
      photoUrl,
      qrPayload,
      qrImage,
      updatedAt: now,
    };

    const [saved] = existing
      ? await db
          .update(studentCards)
          .set(cardValues)
          .where(eq(studentCards.id, existing.id))
          .returning()
      : await db
          .insert(studentCards)
          .values({
            ...cardValues,
            id: `card_${crypto.randomUUID()}`,
            cardNumber: buildCardNumber(application.studentId),
            status: 'Active',
            issuedAt: now,
          })
          .returning();

    res.json({ card: serializeCard(saved) });
  })
);
