import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  adminAccounts,
  adminSessions,
  membershipApplications,
  studentSessions,
} from '../db/schema.js';
import { normalizeEmail } from '../../src/utils/validation.js';
import { verifyAdminPassword } from './adminPassword.js';
import { verifyPassword } from './password.js';

export interface AdminAccount {
  id?: string;
  username?: string;
  email: string;
  displayName: string;
  role: string;
  /** bcrypt hash for database accounts; scrypt hash for legacy env accounts. */
  passwordHash?: string;
  /** Legacy env-only plaintext fallback; never used for database accounts. */
  password?: string;
  mustChangePassword: boolean;
  isActive: boolean;
  source: 'database' | 'environment';
}

export interface AdminIdentity {
  identifier: string;
  displayName: string;
  role: string;
  mustChangePassword: boolean;
}

const MEMBER_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

export const MEMBER_COOKIE = 'jjx_member_session';
export const ADMIN_COOKIE = 'jjx_admin_session';

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.COOKIE_SECURE === 'true' || process.env.VERCEL === '1',
  path: '/',
});

/**
 * Legacy administrator accounts kept for compatibility with existing installs.
 * Passwords are stored only as scrypt hashes. New deployments should bootstrap
 * the database-backed initial administrator instead (see adminAccounts.ts).
 */
const DEFAULT_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    username: 'abdurehmankamal6',
    email: 'abdurehmankamal6@gmail.com',
    passwordHash:
      'scrypt$16384$8$1$sVs/ihtjixlildOAwKimRg==$YKc8q06bv+bpMh90C8p/3lHQ1hv6IEJSoqrDKBe5/Zlvg1HrGC90chvhP32kaamBG6tVzuE5Wovp28YmYNJE4w==',
    displayName: 'Abdurehman Kemal SH. Juneydi',
    role: 'President (Frontend Admin)',
    mustChangePassword: false,
    isActive: true,
    source: 'environment',
  },
  {
    username: 'muradsufiyan6',
    email: 'muradsufiyan6@gmail.com',
    passwordHash:
      'scrypt$16384$8$1$QJWiFUsB1zk/VZ+h8vwKzg==$H0G1cltPp4mXYrjCABo1UihfLB60tICkNh0UBUlJTALcDgviUYS8wojqgEmVGZ16n25b8K/6KNNhrScMWfR7Sw==',
    displayName: 'Murad Sufiyan Muhammed',
    role: 'Secretary (Frontend Admin)',
    mustChangePassword: false,
    isActive: true,
    source: 'environment',
  },
];

function getEnvAdminAccounts(): AdminAccount[] {
  const raw = process.env.ADMIN_ACCOUNTS;
  if (!raw) return DEFAULT_ADMIN_ACCOUNTS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const accounts: AdminAccount[] = [];
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue;
        const record = item as Record<string, unknown>;
        if (
          typeof record.email !== 'string' ||
          typeof record.displayName !== 'string' ||
          typeof record.role !== 'string' ||
          (typeof record.passwordHash !== 'string' && typeof record.password !== 'string')
        ) {
          continue;
        }
        accounts.push({
          username: typeof record.username === 'string' ? record.username : undefined,
          email: record.email,
          displayName: record.displayName,
          role: record.role,
          passwordHash: typeof record.passwordHash === 'string' ? record.passwordHash : undefined,
          password: typeof record.password === 'string' ? record.password : undefined,
          mustChangePassword: false,
          isActive: true,
          source: 'environment',
        });
      }
      if (accounts.length > 0) return accounts;
    }
  } catch {
    console.warn('[auth] ADMIN_ACCOUNTS is not valid JSON; using legacy demo accounts.');
  }
  return DEFAULT_ADMIN_ACCOUNTS;
}

async function findDatabaseAdminAccount(
  identifier: string
): Promise<AdminAccount | undefined> {
  const email = normalizeEmail(identifier);
  if (!email) return undefined;
  const [row] = await db
    .select()
    .from(adminAccounts)
    .where(eq(adminAccounts.email, email))
    .limit(1);
  if (!row) return undefined;
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    role: row.role,
    passwordHash: row.passwordHash,
    mustChangePassword: row.mustChangePassword,
    isActive: row.isActive,
    source: 'database',
  };
}

export async function findAdminAccount(
  identifier: string
): Promise<AdminAccount | undefined> {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) return undefined;
  const dbAccount = await findDatabaseAdminAccount(identifier);
  if (dbAccount) return dbAccount;
  return getEnvAdminAccounts().find(
    (item) =>
      item.username?.toLowerCase() === normalized ||
      normalizeEmail(item.email) === normalizeEmail(identifier)
  );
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

export async function verifyAdminAccountPassword(
  account: AdminAccount,
  password: string
): Promise<boolean> {
  if (!password || !account.isActive) return false;
  if (account.source === 'database') {
    return account.passwordHash
      ? verifyAdminPassword(password, account.passwordHash)
      : false;
  }
  if (account.passwordHash) {
    return verifyPassword(password, account.passwordHash);
  }
  if (typeof account.password === 'string') {
    return safeEqual(account.password, password);
  }
  return false;
}

export async function verifyAdminCredentials(
  identifier: string,
  password: string
): Promise<AdminAccount | undefined> {
  if (!password) return undefined;
  const account = await findAdminAccount(identifier);
  if (!account) return undefined;
  return (await verifyAdminAccountPassword(account, password)) ? account : undefined;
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
      mustChangePassword: account.mustChangePassword,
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
  const session = rows[0];
  if (!session) return null;

  const [account] = await db
    .select({
      displayName: adminAccounts.displayName,
      role: adminAccounts.role,
      mustChangePassword: adminAccounts.mustChangePassword,
      isActive: adminAccounts.isActive,
    })
    .from(adminAccounts)
    .where(eq(adminAccounts.email, normalizeEmail(session.identifier)))
    .limit(1);

  if (account) {
    if (!account.isActive) return null;
    return {
      identifier: session.identifier,
      displayName: account.displayName,
      role: account.role,
      mustChangePassword: account.mustChangePassword,
    };
  }

  // Legacy env-provided administrators remain valid while explicitly configured.
  const envAccount = getEnvAdminAccounts().find(
    (item) => normalizeEmail(item.email) === normalizeEmail(session.identifier)
  );
  if (!envAccount || !envAccount.isActive) return null;
  return {
    identifier: session.identifier,
    displayName: envAccount.displayName,
    role: envAccount.role,
    mustChangePassword: false,
  };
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
    res.status(401).json({ error: 'Your member session has expired. Please log in again.' });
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
    res.status(401).json({ error: 'Administrator login is required.' });
    return;
  }
  const forcedChangeAllowedPaths = new Set(['/session', '/change-password', '/logout']);
  const pathWithoutApiPrefix = req.path.replace(/^\/api\/?/, '');
  if (admin.mustChangePassword && !forcedChangeAllowedPaths.has(pathWithoutApiPrefix)) {
    res.status(403).json({
      error:
        'You must change your initial administrator password before accessing administrative features.',
      code: 'PASSWORD_CHANGE_REQUIRED',
    });
    return;
  }
  res.locals.admin = admin;
  next();
}

export const SESSION_DURATIONS = {
  member: MEMBER_SESSION_MS,
  admin: ADMIN_SESSION_MS,
};
