import bcrypt from 'bcryptjs';
import { getPasswordValidationError } from '../../src/utils/validation.js';

/** bcrypt silently ignores bytes beyond 72; reject longer passwords instead. */
export const ADMIN_PASSWORD_MAX_BYTES = 72;

function getBcryptRounds(): number {
  const configured = Number(process.env.ADMIN_BCRYPT_ROUNDS ?? 12);
  if (!Number.isInteger(configured) || configured < 10 || configured > 14) {
    return 12;
  }
  return configured;
}

export function getAdminPasswordPolicyError(
  password: unknown,
  email?: string
): string | null {
  const baseError = getPasswordValidationError(password, email);
  if (baseError) return baseError;
  if (Buffer.byteLength((password as string).normalize('NFKC'), 'utf8') > ADMIN_PASSWORD_MAX_BYTES) {
    return `Administrator passwords must be ${ADMIN_PASSWORD_MAX_BYTES} bytes or fewer.`;
  }
  return null;
}

export async function hashAdminPassword(password: string): Promise<string> {
  return bcrypt.hash(password.normalize('NFKC'), getBcryptRounds());
}

export async function verifyAdminPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  if (!password || !passwordHash.startsWith('$2')) return false;
  try {
    return await bcrypt.compare(password.normalize('NFKC'), passwordHash);
  } catch {
    return false;
  }
}
