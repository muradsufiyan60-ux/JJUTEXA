import { normalizeStudentId } from './validation';
import type { StudentGender } from '../types';

/** Course label used on the standard ID issued automatically on approval. */
export const STANDARD_ID_COURSE = 'General Technology Program';

/** Neutral portrait shown until the member uploads their own photo. */
export const STANDARD_ID_PHOTO = '/images/member-avatar-placeholder.svg';

/**
 * Deterministic membership credential number for a student ID.
 * Uses FNV-1a so the same student always receives the same credential number.
 */
export function buildCardNumber(studentId: string): string {
  let hash = 0x811c9dc5;
  const value = normalizeStudentId(studentId);
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const digest = (hash >>> 0)
    .toString(36)
    .toUpperCase()
    .padStart(7, '0')
    .slice(0, 6);
  return `JJX-${new Date().getFullYear()}-${digest}`;
}

/** Text embedded in a member's QR code. */
export function buildQrPayload(input: {
  studentId: string;
  gender: StudentGender;
  course: string;
  membershipId?: string;
}): string {
  return [
    'JJUTEXA Member',
    ...(input.membershipId ? [`Membership ID: ${input.membershipId}`] : []),
    `Gender: ${input.gender}`,
    `Course: ${input.course}`,
    `ID: ${normalizeStudentId(input.studentId)}`,
  ].join('\n');
}
