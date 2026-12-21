import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import QRCode from 'qrcode';
import { and, eq, or } from 'drizzle-orm';
import { db } from '../db/client';
import { membershipApplications, studentCards } from '../db/schema';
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
import { ensureMembershipIdForApplication } from '../lib/membershipId';
import { issueStandardCard } from '../lib/standardCard';
import {
  findMemberApplicationByIdentifier,
  memberThrottleKey,
  parseMemberIdentifier,
} from '../lib/memberLookup';
import {
  checkLoginThrottle,
  clearLoginFailures,
  recordLoginFailure,
} from '../lib/throttle';
import { buildQrPayload, STANDARD_ID_PHOTO } from '../../src/utils/memberCard';
import {
  getPasswordValidationError,
  isValidEmail,
  isValidOptionalUrl,
  isValidEthiopianPhone,
  normalizeEthiopianPhone,
  normalizeStudentId,
  toInternationalEthiopianPhone,
} from '../../src/utils/validation';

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

memberRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const rawIdentifier =
      typeof body.studentId === 'string'
        ? body.studentId
        : typeof body.identifier === 'string'
          ? body.identifier
          : typeof body.email === 'string'
            ? body.email
            : '';
    const identifier = parseMemberIdentifier(rawIdentifier);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier) {
      res.status(422).json({
        error: 'Enter your Student ID (e.g., TEXA/0001/26) or registered university email.',
      });
      return;
    }
    if (!password || password.length > 256) {
      res.status(422).json({ error: 'Enter your account password.' });
      return;
    }

    const throttleKey = memberThrottleKey(identifier);
    const now = Date.now();
    const previousFails = await checkLoginThrottle(throttleKey, res, now);
    if (previousFails === null) return;

    const recordLoginFailureFor = async (message: string, status = 401): Promise<void> => {
      await recordLoginFailure(throttleKey, previousFails, now);
      res.status(status).json({ error: message });
    };

    const application = await findMemberApplicationByIdentifier(identifier);
    if (!application) {
      await recordLoginFailureFor('Incorrect Student ID/email or password.');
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
      await recordLoginFailureFor('Incorrect Student ID/email or password.');
      return;
    }

    if (application.status !== 'Approved') {
      res.status(403).json({
        error: application.status === 'Pending' ? PENDING_MESSAGE : REJECTED_MESSAGE,
      });
      return;
    }

    await clearLoginFailures(throttleKey);

    const { token, expiresAt } = await createStudentSession(application.studentIdKey);
    setStudentCookie(res, token, expiresAt);

    let loaded = await loadMember(application.studentIdKey);
    if (
      !loaded.application ||
      !loaded.card ||
      !loaded.card.membershipId ||
      !loaded.application.membershipId
    ) {
      await issueStandardCard(application);
      loaded = await loadMember(application.studentIdKey);
    }
    const currentApplication = loaded.application ?? serializeApplication(application);
    const card = loaded.card ?? serializeCard(await issueStandardCard(application));
    res.json({
      session: {
        isAuthenticated: true,
        studentIdKey: application.studentIdKey,
        studentId: currentApplication.membershipId ?? currentApplication.studentId,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application: currentApplication,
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
      res.status(422).json({ error: 'Enter your Student ID (e.g., TEXA/0001/26).' });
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
    const previousFails = await checkLoginThrottle(throttleKey, res, now);
    if (previousFails === null) return;

    const [application] = await db
      .select()
      .from(membershipApplications)
      .where(
        or(
          eq(membershipApplications.studentIdKey, studentIdKey),
          eq(membershipApplications.membershipId, studentIdKey)
        )
      )
      .limit(1);

    if (!application) {
      await recordLoginFailure(throttleKey, previousFails, now);
      res.status(401).json({ error: 'No membership record matches that Student ID.' });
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
        error: 'This account already has a password. Log in with your Student ID and password instead.',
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
      await recordLoginFailure(throttleKey, previousFails, now);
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
        error: 'This account already has a password. Log in with your Student ID and password instead.',
      });
      return;
    }

    await clearLoginFailures(throttleKey);
    res.json({
      ok: true,
      email: application.universityEmail,
      // The generated Student ID is the preferred login identifier.
      studentId: application.membershipId ?? application.studentId,
    });
  })
);

memberRouter.get(
  '/session',
  requireStudent,
  asyncHandler(async (_req, res) => {
    const studentIdKey = res.locals.studentIdKey as string;
    const expiresAt = res.locals.sessionExpiresAt as Date;
    let { application, card } = await loadMember(studentIdKey);
    if (!application) {
      res.status(401).json({ error: 'Your membership record is no longer available.' });
      return;
    }
    if (application.status !== 'Approved') {
      res.status(401).json({ error: 'Only approved members can access the Member Dashboard.' });
      return;
    }
    if (!card || !card.membershipId || !application.membershipId) {
      const [row] = await db
        .select()
        .from(membershipApplications)
        .where(eq(membershipApplications.studentIdKey, studentIdKey))
        .limit(1);
      if (!row) {
        res.status(401).json({ error: 'Your membership record is no longer available.' });
        return;
      }
      await issueStandardCard(row);
      const refreshed = await loadMember(studentIdKey);
      application = refreshed.application;
      card = refreshed.card;
    }
    if (!application || !card) {
      res.status(401).json({ error: 'Your membership record is no longer available.' });
      return;
    }
    res.json({
      session: {
        isAuthenticated: true,
        studentIdKey,
        studentId: application.membershipId ?? application.studentId,
        issuedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
      application,
      card,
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

    const { membershipId, application: memberApplication } =
      await ensureMembershipIdForApplication(application);
    const phoneInternational = `+${toInternationalEthiopianPhone(phoneDigits)}`;
    const qrPayload = buildQrPayload({
      studentId: memberApplication.studentId,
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

    const [existing] = await db
      .select()
      .from(studentCards)
      .where(eq(studentCards.studentIdKey, studentIdKey))
      .limit(1);

    const now = new Date();
    const cardValues = {
      cardNumber: membershipId,
      membershipId,
      studentId: memberApplication.studentId,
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
        .set({ membershipId, fullName, gender, department, phone: phoneInternational })
        .where(eq(membershipApplications.id, memberApplication.id))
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
