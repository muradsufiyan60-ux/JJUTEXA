import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '../db/client';
import {
  adminSessions,
  membershipApplications,
  studentSessions,
} from '../db/schema';

export interface AdminAccount {
  username: string;
  email: string;
  password: string;
  displayName: string;
  role: string;
}

export interface AdminIdentity {
  identifier: string;
  displayName: string;
  role: string;
}

const MEMBER_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

export const MEMBER_COOKIE = 'jjx_member_session';
export const ADMIN_COOKIE = 'jjx_admin_session';

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.COOKIE_SECURE === 'true',
  path: '/',
});

/** Demo accounts; override with ADMIN_ACCOUNTS (JSON array) in production. */
const DEFAULT_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    username: 'abdurehmankamal6',
    email: 'abdurehmankamal6@gmail.com',
    password: 'jjutexa6',
    displayName: 'Abdurehman Kemal SH. Juneydi',
    role: 'President (Frontend Admin)',
  },
  {
    username: 'muradsufiyan6',
    email: 'muradsufiyan6@gmail.com',
    password: 'jjutexa6',
    displayName: 'Murad Sufiyan Muhammed',
    role: 'Secretary (Frontend Admin)',
  },
];

export function getAdminAccounts(): AdminAccount[] {
  const raw = process.env.ADMIN_ACCOUNTS;
  if (!raw) return DEFAULT_ADMIN_ACCOUNTS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter(
        (item): item is AdminAccount =>
          typeof item?.username === 'string' &&
          typeof item?.email === 'string' &&
          typeof item?.password === 'string' &&
          typeof item?.displayName === 'string' &&
          typeof item?.role === 'string'
      );
    }
  } catch {
    console.warn('[auth] ADMIN_ACCOUNTS is not valid JSON; using demo accounts.');
  }
  return DEFAULT_ADMIN_ACCOUNTS;
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function newToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function verifyAdminCredentials(
  identifier: string,
  password: string
): AdminAccount | undefined {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized || !password) return undefined;
  const account = getAdminAccounts().find(
    (item) =>
      item.username.toLowerCase() === normalized || item.email.toLowerCase() === normalized
  );
  if (!account) return undefined;
  return safeEqual(account.password, password) ? account : undefined;
}

export async function createStudentSession(studentIdKey: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + MEMBER_SESSION_MS);
  await db.insert(studentSessions).values({
    id: `ses_${crypto.randomUUID()}`,
    tokenHash: sha256(token),
    studentIdKey,
    expiresAt,
  });
  return { token, expiresAt };
}

export async function findStudentSession(
  req: Request
): Promise<{ studentIdKey: string; expiresAt: Date } | null> {
  const token = req.cookies?.[MEMBER_COOKIE] as string | undefined;
  if (!token) return null;
  const rows = await db
    .select({
      studentIdKey: studentSessions.studentIdKey,
      expiresAt: studentSessions.expiresAt,
    })
    .from(studentSessions)
    .where(
      and(
        eq(studentSessions.tokenHash, sha256(token)),
        isNull(studentSessions.revokedAt),
        gt(studentSessions.expiresAt, new Date())
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

export function setStudentCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(MEMBER_COOKIE, token, { ...cookieOptions(), expires: expiresAt });
}

export async function revokeStudentSession(req: Request): Promise<void> {
  const token = req.cookies?.[MEMBER_COOKIE] as string | undefined;
  if (!token) return;
  await db
    .update(studentSessions)
    .set({ revokedAt: new Date() })
    .where(eq(studentSessions.tokenHash, sha256(token)));
}

export async function createAdminSession(account: AdminAccount): Promise<{
  token: string;
  expiresAt: Date;
  identity: AdminIdentity;
}> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_MS);
  await db.insert(adminSessions).values({
    id: `adm_${crypto.randomUUID()}`,
    tokenHash: sha256(token),
    identifier: account.email,
    displayName: account.displayName,
    role: account.role,
    expiresAt,
  });
  return {
    token,
    expiresAt,
    identity: {
      identifier: account.email,
      displayName: account.displayName,
      role: account.role,
    },
  };
}

export async function findAdminSession(req: Request): Promise<AdminIdentity | null> {
  const token = req.cookies?.[ADMIN_COOKIE] as string | undefined;
  if (!token) return null;
  const rows = await db
    .select({
      identifier: adminSessions.identifier,
      displayName: adminSessions.displayName,
      role: adminSessions.role,
    })
    .from(adminSessions)
    .where(
      and(
        eq(adminSessions.tokenHash, sha256(token)),
        isNull(adminSessions.revokedAt),
        gt(adminSessions.expiresAt, new Date())
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

export function setAdminCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(ADMIN_COOKIE, token, { ...cookieOptions(), expires: expiresAt });
}

export async function revokeAdminSession(req: Request): Promise<void> {
  const token = req.cookies?.[ADMIN_COOKIE] as string | undefined;
  if (!token) return;
  await db
    .update(adminSessions)
    .set({ revokedAt: new Date() })
    .where(eq(adminSessions.tokenHash, sha256(token)));
}

export async function requireStudent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const session = await findStudentSession(req);
  if (!session) {
    res.status(401).json({ error: 'Your member session has expired. Please sign in again.' });
    return;
  }
  // Approval is re-checked on every request so only currently approved
  // members can use the Member Portal or the digital ID endpoints.
  const [application] = await db
    .select({ status: membershipApplications.status })
    .from(membershipApplications)
    .where(eq(membershipApplications.studentIdKey, session.studentIdKey))
    .limit(1);
  if (!application || application.status !== 'Approved') {
    const token = req.cookies?.[MEMBER_COOKIE] as string | undefined;
    if (token) {
      await db
        .update(studentSessions)
        .set({ revokedAt: new Date() })
        .where(eq(studentSessions.tokenHash, sha256(token)));
    }
    res.status(401).json({
      error:
        'Only approved members can access the Member Portal. Please check your application status.',
    });
    return;
  }
  res.locals.studentIdKey = session.studentIdKey;
  res.locals.sessionExpiresAt = session.expiresAt;
  next();
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const admin = await findAdminSession(req);
  if (!admin) {
    res.status(401).json({ error: 'Administrator sign-in is required.' });
    return;
  }
  res.locals.admin = admin;
  next();
}

export const SESSION_DURATIONS = {
  member: MEMBER_SESSION_MS,
  admin: ADMIN_SESSION_MS,
};
