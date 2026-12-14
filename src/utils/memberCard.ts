import { normalizeStudentId } from './validation';
import type { StudentGender } from '../types';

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
}): string {
  return [
    'JJUTEXA Member',
    `Gender: ${input.gender}`,
    `Course: ${input.course}`,
    `ID: ${normalizeStudentId(input.studentId)}`,
  ].join('\n');
}
