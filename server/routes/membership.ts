import { Router } from 'express';
import { eq, or, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { membershipApplications } from '../db/schema.js';
import { asyncHandler, isNonEmptyString } from '../lib/http.js';
import { hashPassword } from '../lib/password.js';
import { serializeApplication, serializePublicApplication } from '../lib/serialize.js';
import { generateReferenceNumber } from '../../src/utils/id.js';
import {
  getPasswordValidationError,
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizeStudentId,
} from '../../src/utils/validation.js';

export const membershipRouter = Router();

const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Graduate'];

membershipRouter.get(
  '/summary',
  asyncHandler(async (_req, res) => {
    const rows = await db
      .select({ status: membershipApplications.status })
      .from(membershipApplications);
    res.json({
      total: rows.length,
      approved: rows.filter((row) => row.status === 'Approved').length,
      pending: rows.filter((row) => row.status === 'Pending').length,
      rejected: rows.filter((row) => row.status === 'Rejected').length,
    });
  })
);

membershipRouter.get(
  '/lookup',
  asyncHandler(async (req, res) => {
    const query = typeof req.query.query === 'string' ? req.query.query : '';
    const normalized = normalizeStudentId(query);
    if (!normalized) {
      res.status(400).json({ error: 'Enter a student ID or application reference number.' });
      return;
    }
    const [row] = await db
      .select()
      .from(membershipApplications)
      .where(
        or(
          eq(membershipApplications.studentIdKey, normalized),
          eq(membershipApplications.membershipId, normalized),
          eq(membershipApplications.referenceNumber, query.trim().toUpperCase())
        )
      )
      .limit(1);
    if (!row) {
      res.status(404).json({ error: 'No membership application matched that search.' });
      return;
    }
    res.json({ application: serializePublicApplication(row) });
  })
);

membershipRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    // Membership IDs are generated automatically by the backend; the optional
    // studentId input is kept only for backward compatibility with older clients.
    const studentId = isNonEmptyString(body.studentId, 3) ? body.studentId.trim() : '';
    const providedStudentIdKey = studentId ? normalizeStudentId(studentId) : '';
    const fullName = isNonEmptyString(body.fullName, 3) ? body.fullName.trim() : '';
    const universityEmail = isNonEmptyString(body.universityEmail)
      ? body.universityEmail.trim()
      : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const phone = isNonEmptyString(body.phone) ? body.phone.trim() : '';
    const college = isNonEmptyString(body.college) ? body.college.trim() : '';
    const department = isNonEmptyString(body.department) ? body.department.trim() : '';
    const academicYear = isNonEmptyString(body.academicYear) ? body.academicYear.trim() : '';

    if (!fullName) {
      res.status(422).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(universityEmail)) {
      res.status(422).json({ error: 'Please enter a valid university email address.' });
      return;
    }
    const passwordError = getPasswordValidationError(password, universityEmail);
    if (passwordError) {
      res.status(422).json({ error: passwordError });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(422).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!college || !department) {
      res.status(422).json({ error: 'Please select your college and department.' });
      return;
    }
    if (!ACADEMIC_YEARS.includes(academicYear)) {
      res.status(422).json({ error: 'Please select your academic year.' });
      return;
    }
    if (body.agreedToRules !== true) {
      res.status(422).json({ error: 'You must agree to the JJUTEXA rules and regulations.' });
      return;
    }

    if (providedStudentIdKey) {
      const [duplicate] = await db
        .select({ id: membershipApplications.id })
        .from(membershipApplications)
        .where(eq(membershipApplications.studentIdKey, providedStudentIdKey))
        .limit(1);
      if (duplicate) {
        res.status(409).json({
          error: `An application with Student ID "${studentId}" already exists.`,
        });
        return;
      }
    }

    const normalizedEmail = normalizeEmail(universityEmail);
    const [emailTaken] = await db
      .select({ id: membershipApplications.id })
      .from(membershipApplications)
      .where(
        sql`lower(btrim(${membershipApplications.universityEmail})) = ${normalizedEmail}`
      )
      .limit(1);
    if (emailTaken) {
      res.status(409).json({
        error: 'An application already exists with that university email address.',
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    let referenceNumber = generateReferenceNumber('JJUTEXA');
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const [taken] = await db
        .select({ id: membershipApplications.id })
        .from(membershipApplications)
        .where(eq(membershipApplications.referenceNumber, referenceNumber))
        .limit(1);
      if (!taken) break;
      referenceNumber = generateReferenceNumber('JJUTEXA');
    }

    const applicationId = `app-${crypto.randomUUID()}`;
    const studentIdKey = providedStudentIdKey || applicationId;

    const [row] = await db
      .insert(membershipApplications)
      .values({
        id: applicationId,
        referenceNumber,
        studentId,
        studentIdKey,
        fullName,
        gender: ['Male', 'Female', 'Prefer not to say'].includes(body.gender) ? body.gender : '',
        universityEmail,
        phone,
        college,
        department,
        academicYear,
        passwordHash,
        passwordUpdatedAt: new Date(),
        technicalSkills: Array.isArray(body.technicalSkills) ? body.technicalSkills : [],
        technologyInterests: Array.isArray(body.technologyInterests)
          ? body.technologyInterests
          : [],
        previousExperience:
          typeof body.previousExperience === 'string' ? body.previousExperience.trim() : '',
        motivation: typeof body.motivation === 'string' ? body.motivation.trim() : '',
        contribution: typeof body.contribution === 'string' ? body.contribution.trim() : '',
        agreedToRules: true,
        status: 'Pending',
        membershipTier: 'General Member',
        adminNotes: '',
        isDemoRecord: false,
      })
      .returning();

    res.status(201).json({ application: serializeApplication(row) });
  })
);
