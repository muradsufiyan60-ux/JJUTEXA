export function normalizeStudentId(studentId: string): string {
  return studentId.trim().toUpperCase().replace(/\s+/g, '');
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length === 10) {
    digits = '251' + digits.slice(1);
  }
  return digits;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/**
 * Shared password policy for student accounts. Returns a human-readable
 * message describing the first unmet requirement, or `null` when valid.
 */
export function getPasswordValidationError(
  password: unknown,
  email?: string
): string | null {
  if (typeof password !== 'string' || password.length === 0) {
    return 'Enter a password to secure your account.';
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  if (email && password.trim().toLowerCase() === email.trim().toLowerCase()) {
    return 'Password cannot be the same as your email address.';
  }
  return null;
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s()-]/g, '');
  return /^\+?[0-9]{9,15}$/.test(cleaned);
}

export function isValidOptionalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Normalizes an Ethiopian phone number to the international digits-only form
 * used for storage and comparison (e.g. "0911 000 001" -> "251911000001").
 */
export function normalizeEthiopianPhone(phone: string): string {
  let digits = normalizePhone(phone);
  // Tolerate a duplicated country code such as "+251 251 911..."
  if (digits.startsWith('251251')) {
    digits = `251${digits.slice(6)}`;
  }
  // Accept a bare national subscriber number without the leading zero
  // (e.g. "911000001" -> "251911000001").
  if (/^[79]\d{8}$/.test(digits)) {
    digits = `251${digits}`;
  }
  return digits;
}

/** Ethiopian mobile numbers: +251 followed by 9 or 7 and eight digits. */
export function isValidEthiopianPhone(phone: string): boolean {
  return /^251[79]\d{8}$/.test(normalizeEthiopianPhone(phone));
}

/** Formats stored digits as "+251 91 100 0001" for display. */
export function formatEthiopianPhone(phone: string): string {
  const digits = normalizeEthiopianPhone(phone);
  if (!/^251\d{9}$/.test(digits)) return phone;
  return `+251 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
}

/** Builds the canonical international form from a national subscriber number. */
export function toInternationalEthiopianPhone(nationalNumber: string): string {
  const digits = nationalNumber.replace(/\D/g, '');
  if (digits.startsWith('251')) return digits;
  if (digits.startsWith('0')) return `251${digits.slice(1)}`;
  return `251${digits}`;
}
